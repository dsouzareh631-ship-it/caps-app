import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  deleteUser,
} from 'firebase/auth';
import { doc, setDoc, deleteDoc, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { auth, db } from './firebase';

export async function signUp(email: string, password: string, displayName: string, username: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  // Claim the username before writing the profile. Reservations are create-only
  // in the security rules, so this write fails outright if another account
  // already holds the name — making the claim atomic rather than a
  // check-then-write race between two simultaneous signups.
  try {
    await setDoc(doc(db, 'usernames', username), { uid: credential.user.uid });
  } catch {
    // Roll back the half-created account so the email address is free to retry.
    try {
      await deleteUser(credential.user);
    } catch {
      // Best effort — an orphaned auth account with no profile is harmless.
    }
    throw new Error('That username is already taken.');
  }

  await setDoc(doc(db, 'users', credential.user.uid), {
    uid: credential.user.uid,
    displayName,
    username,
    email,
    createdAt: Date.now(),
    totalCaps: 0,
    totalGames: 0,
    totalWins: 0,
    totalLosses: 0,
    currentWinStreak: 0,
    bestWinStreak: 0,
    groupIds: [],
  });
  return credential.user;
}

export async function logIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

export async function logOut() {
  await signOut(auth);
}

export async function deleteAccount(userId: string): Promise<void> {
  // Remove user from all their groups (delete group if they were the last member)
  const userSnap = await getDoc(doc(db, 'users', userId));
  const groupIds: string[] = userSnap.exists() ? (userSnap.data().groupIds ?? []) : [];

  await Promise.all(
    groupIds.map(async (groupId) => {
      const groupSnap = await getDoc(doc(db, 'groups', groupId));
      if (!groupSnap.exists()) return;
      const members: string[] = groupSnap.data().members ?? [];
      const remaining = members.filter((m) => m !== userId);
      if (remaining.length === 0) {
        await deleteDoc(doc(db, 'groups', groupId));
      } else {
        await updateDoc(doc(db, 'groups', groupId), { members: arrayRemove(userId) });
      }
    })
  );

  // Release the username reservation so the name becomes available again.
  // Must happen before the user doc is deleted, while we still know the name.
  const username: string | undefined = userSnap.exists() ? userSnap.data().username : undefined;
  if (username) {
    try {
      await deleteDoc(doc(db, 'usernames', username));
    } catch {
      // Non-fatal: losing a reservation only means the name stays taken.
    }
  }

  // Delete Firestore user document
  await deleteDoc(doc(db, 'users', userId));

  // Delete Firebase Auth account (must be last — loses auth context after this).
  // auth.currentUser can be null if the session expired during the operation above;
  // in that case the auth account still exists but the Firestore doc is gone, which
  // is acceptable — Firebase Auth accounts with no Firestore doc are harmless.
  const firebaseUser = auth.currentUser;
  if (firebaseUser) {
    try {
      await deleteUser(firebaseUser);
    } catch (e: any) {
      // auth/user-not-found means it was already deleted — safe to ignore.
      // auth/requires-recent-login is re-thrown so the caller can prompt re-auth.
      if (e.code !== 'auth/user-not-found') throw e;
    }
  }
}

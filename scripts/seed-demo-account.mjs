// Creates the App Store review demo accounts, a demo group, game history, and
// one pending game so a reviewer can exercise the verification flow end to end.
//
//   node scripts/seed-demo-account.mjs
//
// Safe to re-run: existing accounts are signed into rather than recreated, and
// games are only seeded if the demo group has none yet.
import { initializeApp } from 'firebase/app';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, updateDoc, getDoc, getDocs, addDoc,
  collection, query, where,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBhS_yEJZbEMHDMGoSiZnyBXOF4V3fj5Rw',
  authDomain: 'capsapp-bdaaa.firebaseapp.com',
  projectId: 'capsapp-bdaaa',
  storageBucket: 'capsapp-bdaaa.firebasestorage.app',
  messagingSenderId: '420559417486',
  appId: '1:420559417486:web:625f3533999bedf30cd9df',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Read from the environment — this repo is public, so the working credential
// for a live account must not be committed alongside it.
//   DEMO_PASSWORD='...' node scripts/seed-demo-account.mjs
const PASSWORD = process.env.DEMO_PASSWORD;
if (!PASSWORD) {
  console.error('Set DEMO_PASSWORD to the demo account password before running.');
  process.exit(1);
}

// The first entry is the account handed to App Review.
const ACCOUNTS = [
  { key: 'reviewer', email: 'appreview@capstracker.app',    username: 'appreview', displayName: 'App Review' },
  { key: 'danny',    email: 'demo.danny@capstracker.app',   username: 'dannyo',    displayName: 'Danny Ortiz' },
  { key: 'marcus',   email: 'demo.marcus@capstracker.app',  username: 'marcusk',   displayName: 'Marcus King' },
];

const DAY = 86_400_000;
const now = Date.now();

// logger, teammate, stats. Stats accrue to the logger on verification.
const GAMES = [
  { logger: 'danny',    with: 'reviewer', capsMade: 6, bounces: 2, rebuttals: 1, floaters: 0, gameWinners: 1, result: 'win',  notes: 'Comeback from 0-4 down.', daysAgo: 14 },
  { logger: 'reviewer', with: 'danny',    capsMade: 4, bounces: 1, rebuttals: 0, floaters: 1, gameWinners: 0, result: 'loss', notes: '',                        daysAgo: 12 },
  { logger: 'marcus',   with: 'danny',    capsMade: 8, bounces: 3, rebuttals: 2, floaters: 0, gameWinners: 1, result: 'win',  notes: 'Marcus on fire.',         daysAgo: 10 },
  { logger: 'reviewer', with: 'marcus',   capsMade: 7, bounces: 2, rebuttals: 1, floaters: 1, gameWinners: 1, result: 'win',  notes: '',                        daysAgo: 7 },
  { logger: 'danny',    with: 'marcus',   capsMade: 5, bounces: 0, rebuttals: 1, floaters: 0, gameWinners: 0, result: 'loss', notes: '',                        daysAgo: 5 },
  { logger: 'reviewer', with: 'danny',    capsMade: 9, bounces: 4, rebuttals: 0, floaters: 2, gameWinners: 1, result: 'win',  notes: 'Best night yet.',         daysAgo: 3 },
];

// Logged by Danny, tagging the reviewer — this is the one left pending so the
// reviewer sees a verification request waiting when they sign in.
const PENDING = {
  logger: 'danny', with: 'reviewer',
  capsMade: 7, bounces: 3, rebuttals: 2, floaters: 1, gameWinners: 1,
  result: 'win', notes: 'Verify me!', daysAgo: 1,
};

const uids = {};

async function as(key) {
  const acct = ACCOUNTS.find((a) => a.key === key);
  await signOut(auth).catch(() => {});
  await signInWithEmailAndPassword(auth, acct.email, PASSWORD);
  return acct;
}

// ── 1. Accounts ────────────────────────────────────────────────
for (const acct of ACCOUNTS) {
  let uid;
  try {
    const cred = await createUserWithEmailAndPassword(auth, acct.email, PASSWORD);
    uid = cred.user.uid;
    console.log(`  created  ${acct.email}`);
  } catch (e) {
    if (e.code !== 'auth/email-already-in-use') throw e;
    const cred = await signInWithEmailAndPassword(auth, acct.email, PASSWORD);
    uid = cred.user.uid;
    console.log(`  exists   ${acct.email}`);
  }
  uids[acct.key] = uid;

  await setDoc(doc(db, 'users', uid), {
    uid,
    displayName: acct.displayName,
    username: acct.username,
    email: acct.email,
    createdAt: now - 20 * DAY,
    totalCaps: 0, totalGames: 0, totalWins: 0, totalLosses: 0,
    currentWinStreak: 0, bestWinStreak: 0,
    groupIds: [],
  }, { merge: true });

  // Reservation write fails until the new firestore.rules are deployed; the
  // app self-heals it on next sign-in, so a failure here is not fatal.
  try {
    await setDoc(doc(db, 'usernames', acct.username), { uid });
  } catch {
    console.log(`  note     username reservation for @${acct.username} skipped (rules not deployed yet)`);
  }
}

// ── 2. Group ───────────────────────────────────────────────────
await as('danny');
const existing = await getDocs(query(collection(db, 'groups'), where('code', '==', 'DEMO01')));
let groupId;
if (existing.empty) {
  const ref = doc(collection(db, 'groups'));
  await setDoc(ref, {
    id: ref.id,
    name: 'Demo League',
    code: 'DEMO01',
    createdBy: uids.danny,
    members: Object.values(uids),
    createdAt: now - 20 * DAY,
  });
  groupId = ref.id;
  console.log(`  created  group Demo League (code DEMO01)`);
} else {
  groupId = existing.docs[0].id;
  console.log(`  exists   group Demo League`);
}

// Each user records their own membership — the rules only let a user write
// their own groupIds.
for (const acct of ACCOUNTS) {
  await as(acct.key);
  await updateDoc(doc(db, 'users', uids[acct.key]), { groupIds: [groupId] });
}

// ── 3. Games ───────────────────────────────────────────────────
const already = await getDocs(query(collection(db, 'games'), where('players', 'array-contains', uids.reviewer)));
if (already.empty) {
  const stats = {};
  for (const k of Object.keys(uids)) {
    stats[k] = { totalCaps: 0, totalGames: 0, totalWins: 0, totalLosses: 0, currentWinStreak: 0, bestWinStreak: 0 };
  }

  for (const g of GAMES) {
    await as(g.logger);
    const players = [uids[g.logger], uids[g.with]];
    await addDoc(collection(db, 'games'), {
      userId: uids[g.logger],
      players,
      capsMade: g.capsMade, bounces: g.bounces, rebuttals: g.rebuttals,
      floaters: g.floaters, gameWinners: g.gameWinners,
      result: g.result, notes: g.notes,
      date: now - g.daysAgo * DAY,
      status: 'verified',
      approvals: [uids[g.with]],
      rejections: [],
      createdAt: now - g.daysAgo * DAY,
    });

    const s = stats[g.logger];
    s.totalCaps += g.capsMade + g.bounces + g.rebuttals + g.floaters + g.gameWinners;
    s.totalGames += 1;
    if (g.result === 'win') {
      s.totalWins += 1;
      s.currentWinStreak += 1;
      s.bestWinStreak = Math.max(s.bestWinStreak, s.currentWinStreak);
    } else {
      s.totalLosses += 1;
      s.currentWinStreak = 0;
    }
    console.log(`  game     ${g.logger} ${g.result} (${g.daysAgo}d ago)`);
  }

  for (const acct of ACCOUNTS) {
    await as(acct.key);
    await updateDoc(doc(db, 'users', uids[acct.key]), stats[acct.key]);
  }

  await as(PENDING.logger);
  await addDoc(collection(db, 'games'), {
    userId: uids[PENDING.logger],
    players: [uids[PENDING.logger], uids[PENDING.with]],
    capsMade: PENDING.capsMade, bounces: PENDING.bounces, rebuttals: PENDING.rebuttals,
    floaters: PENDING.floaters, gameWinners: PENDING.gameWinners,
    result: PENDING.result, notes: PENDING.notes,
    date: now - PENDING.daysAgo * DAY,
    status: 'pending',
    approvals: [],
    rejections: [],
    createdAt: now - PENDING.daysAgo * DAY,
  });
  console.log(`  game     pending, awaiting @appreview`);
} else {
  console.log('  exists   games already seeded, skipping');
}

await signOut(auth).catch(() => {});

console.log(`
─────────────────────────────────────────────
App Review demo account: ${ACCOUNTS[0].email}
(password is whatever DEMO_PASSWORD was set to)
─────────────────────────────────────────────`);
process.exit(0);

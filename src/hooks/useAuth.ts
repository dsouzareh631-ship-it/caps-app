import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ensureUsernameReservation } from '../lib/db';

export function useAuth() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);

      // Claim the username reservation for accounts created before the
      // /usernames collection existed. Fire-and-forget: a failure only means
      // the legacy name stays unreserved, which never blocks sign-in.
      if (u) {
        ensureUsernameReservation(u.uid).catch(() => {});
      }
    });
    return unsub;
  }, []);

  return { user, loading };
}

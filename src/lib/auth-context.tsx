import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { onValue, ref, set } from 'firebase/database';
import { auth, db } from './firebase';

export type Role = 'guest' | 'contributor' | 'admin';

export type EventItem = {
  id: string;
  name?: string;
  description?: string;
  coordinates?: string;
  accuration?: string;
  createdBy?: string;
};

type AuthContextValue = {
  user: User | null;
  role: Role;
  /** true saat status login atau role belum selesai dibaca */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // Role disimpan bersama uid supaya tidak terbaca role milik user sebelumnya.
  const [roleInfo, setRoleInfo] = useState<{ uid: string; role: Role } | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onValue(
      ref(db, `users/${user.uid}/role`),
      (snap) => {
        const value = snap.val();
        setRoleInfo({ uid: user.uid, role: value === 'admin' ? 'admin' : 'contributor' });
      },
      () => setRoleInfo({ uid: user.uid, role: 'contributor' })
    );
    return unsubscribe;
  }, [user]);

  const role: Role = user && roleInfo?.uid === user.uid ? roleInfo.role : user ? 'contributor' : 'guest';
  const loading = !authReady || (!!user && roleInfo?.uid !== user.uid);

  const value: AuthContextValue = {
    user,
    role,
    loading,
    login: async (email, password) => {
      await signInWithEmailAndPassword(auth, email, password);
    },
    register: async (email, password) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Akun baru selalu kontributor. Admin hanya bisa dibuat manual dari Firebase Console.
      await set(ref(db, `users/${cred.user.uid}`), { role: 'contributor' });
    },
    logout: async () => {
      await signOut(auth);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}

/** Admin bisa mengedit semua event. Kontributor hanya event yang dia buat sendiri. */
export function canEditEvent(
  item: Pick<EventItem, 'createdBy'>,
  user: User | null,
  role: Role
): boolean {
  if (!user) return false;
  if (role === 'admin') return true;
  return item.createdBy === user.uid;
}

export const ROLE_LABEL: Record<Role, string> = {
  guest: 'Tamu',
  contributor: 'Kontributor',
  admin: 'Admin',
};

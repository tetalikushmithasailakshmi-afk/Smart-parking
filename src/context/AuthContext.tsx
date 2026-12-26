import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { mockUser as demoMember, mockAdmin as demoAdmin } from '@/data/mockData';
import type { UserRole } from '@/types';

export interface AuthProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  vehicleNumber: string;
  memberSince: string;
}

interface AuthState {
  profile: AuthProfile | null;
  loading: boolean;
  demoMode: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  register: (input: { name: string; email: string; password: string; phone: string; vehicleNumber: string }) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ ok: boolean; message: string }>;
  updateProfileInfo: (input: { name: string; phone: string; vehicleNumber: string }) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthState | null>(null);

function memberSince(): string {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (!fbUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db!, 'users', fbUser.uid));
        const data = snap.exists() ? snap.data() : null;
        setProfile({
          uid: fbUser.uid,
          name: (data?.name as string) ?? fbUser.displayName ?? fbUser.email ?? 'Member',
          email: (data?.email as string) ?? fbUser.email ?? '',
          phone: (data?.phone as string) ?? '',
          role: (data?.role as UserRole) === 'admin' ? 'admin' : 'user',
          vehicleNumber: (data?.vehicleNumber as string) ?? '',
          memberSince: (data?.memberSince as string) ?? memberSince(),
        });
      } catch {
        setProfile({
          uid: fbUser.uid,
          name: fbUser.displayName ?? fbUser.email ?? 'Member',
          email: fbUser.email ?? '',
          phone: '',
          role: 'user',
          vehicleNumber: '',
          memberSince: memberSince(),
        });
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string): Promise<{ ok: boolean; message: string }> => {
    if (!isFirebaseConfigured || !auth) {
      // Demo mode: admin@ leads to the admin console, anything else to the member portal.
      const role = email.trim().toLowerCase().startsWith('admin') ? 'admin' : 'user';
      setProfile(role === 'admin' ? { ...demoAdmin, uid: demoAdmin.id } : { ...demoMember, uid: demoMember.id });
      return { ok: true, message: 'Signed in (demo mode)' };
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true, message: 'Signed in' };
    } catch (e) {
      return { ok: false, message: friendlyAuthError(e) };
    }
  };

  const register = async (input: {
    name: string; email: string; password: string; phone: string; vehicleNumber: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (!isFirebaseConfigured || !auth || !db) {
      setProfile({
        uid: 'demo-new', name: input.name, email: input.email, phone: input.phone,
        role: 'user', vehicleNumber: input.vehicleNumber, memberSince: memberSince(),
      });
      return { ok: true, message: 'Account created (demo mode)' };
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
      await updateProfile(cred.user, { displayName: input.name });
      // Every self-registered account is a regular user; admins are promoted
      // manually in the Firestore console. The role field is never accepted
      // from client input.
      await setDoc(doc(db, 'users', cred.user.uid), {
        name: input.name,
        email: input.email.trim(),
        phone: input.phone,
        vehicleNumber: input.vehicleNumber,
        role: 'user',
        memberSince: memberSince(),
        status: 'active',
        createdAt: new Date().toISOString(),
      });
      return { ok: true, message: 'Account created' };
    } catch (e) {
      return { ok: false, message: friendlyAuthError(e) };
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      return { ok: false, message: 'Password reset needs Firebase to be configured (add your .env keys).' };
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true, message: 'Password reset email sent — check your inbox.' };
    } catch (e) {
      return { ok: false, message: friendlyAuthError(e) };
    }
  };

  const updateProfileInfo = async (input: { name: string; phone: string; vehicleNumber: string }) => {
    if (profile && profile.uid.startsWith('demo')) {
      setProfile({ ...profile, ...input });
      return { ok: true, message: 'Profile updated (demo mode)' };
    }
    if (!isFirebaseConfigured || !db || !profile) {
      return { ok: false, message: 'Sign in first.' };
    }
    try {
      await setDoc(doc(db, 'users', profile.uid), {
        name: input.name, phone: input.phone, vehicleNumber: input.vehicleNumber,
        email: profile.email, role: profile.role, memberSince: profile.memberSince,
        status: 'active',
      }, { merge: true });
      setProfile({ ...profile, ...input });
      return { ok: true, message: 'Profile updated' };
    } catch (e) {
      return { ok: false, message: friendlyAuthError(e) };
    }
  };

  const value = useMemo<AuthState>(
    () => ({ profile, loading, demoMode: !isFirebaseConfigured, login, register, logout, resetPassword, updateProfileInfo }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function friendlyAuthError(e: unknown): string {
  const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists — try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again in a minute.';
    case 'auth/network-request-failed':
      return 'Network error — check your connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

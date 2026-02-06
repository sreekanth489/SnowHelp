import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { AppUser, UserRole } from '../types';

export async function signUp(
  email: string,
  password: string,
  displayName: string,
): Promise<string> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });
  return credential.user.uid;
}

export async function signIn(email: string, password: string): Promise<string> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user.uid;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function setUserRole(
  uid: string,
  email: string,
  displayName: string,
  role: UserRole,
): Promise<void> {
  const userData: Omit<AppUser, 'uid'> = {
    email,
    displayName,
    photoURL: '',
    role,
    phone: '',
    address: '',
    createdAt: new Date(),
  };
  await setDoc(doc(db, 'users', uid), userData);
}

export async function getUserProfile(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() } as AppUser;
}

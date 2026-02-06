import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  collection,
  query,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebaseConfig';
import { Provider } from '../types';

const PROVIDERS = 'providers';

export async function createProviderProfile(provider: Provider): Promise<void> {
  const { uid, ...data } = provider;
  await setDoc(doc(db, PROVIDERS, uid), data);
}

export async function getProviderProfile(uid: string): Promise<Provider | null> {
  const snap = await getDoc(doc(db, PROVIDERS, uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() } as Provider;
}

export async function updateProviderProfile(
  uid: string,
  data: Partial<Provider>,
): Promise<void> {
  await updateDoc(doc(db, PROVIDERS, uid), data as Record<string, unknown>);
}

export async function getActiveProviders(): Promise<Provider[]> {
  const q = query(
    collection(db, PROVIDERS),
    where('isActive', '==', true),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as Provider));
}

export async function getProvidersByArea(serviceArea: string): Promise<Provider[]> {
  const q = query(
    collection(db, PROVIDERS),
    where('isActive', '==', true),
    where('serviceArea', '==', serviceArea),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as Provider));
}

export async function uploadProfilePhoto(
  uid: string,
  uri: string,
): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const photoRef = ref(storage, `profilePhotos/${uid}`);
  await uploadBytes(photoRef, blob);
  const downloadURL = await getDownloadURL(photoRef);
  await updateDoc(doc(db, PROVIDERS, uid), { photoURL: downloadURL });
  return downloadURL;
}

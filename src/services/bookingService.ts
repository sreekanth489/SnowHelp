import {
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { Booking, BookingStatus } from '../types';

const BOOKINGS = 'bookings';

function toBooking(id: string, data: Record<string, unknown>): Booking {
  return {
    id,
    customerId: data.customerId as string,
    providerId: data.providerId as string,
    serviceType: data.serviceType as Booking['serviceType'],
    address: data.address as string,
    scheduledDate: (data.scheduledDate as Timestamp)?.toDate?.() ?? new Date(data.scheduledDate as string),
    status: data.status as BookingStatus,
    price: data.price as number,
    notes: (data.notes as string) ?? '',
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
    providerName: data.providerName as string | undefined,
    customerName: data.customerName as string | undefined,
  };
}

export async function createBooking(
  booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, BOOKINGS), {
    ...booking,
    scheduledDate: Timestamp.fromDate(
      booking.scheduledDate instanceof Date
        ? booking.scheduledDate
        : new Date(booking.scheduledDate),
    ),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
): Promise<void> {
  await updateDoc(doc(db, BOOKINGS, bookingId), {
    status,
    updatedAt: Timestamp.now(),
  });
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
  const snap = await getDoc(doc(db, BOOKINGS, bookingId));
  if (!snap.exists()) return null;
  return toBooking(snap.id, snap.data() as Record<string, unknown>);
}

export async function getCustomerBookings(customerId: string): Promise<Booking[]> {
  const q = query(
    collection(db, BOOKINGS),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toBooking(d.id, d.data() as Record<string, unknown>));
}

export async function getProviderBookings(providerId: string): Promise<Booking[]> {
  const q = query(
    collection(db, BOOKINGS),
    where('providerId', '==', providerId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toBooking(d.id, d.data() as Record<string, unknown>));
}

export function onProviderBookings(
  providerId: string,
  callback: (bookings: Booking[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, BOOKINGS),
    where('providerId', '==', providerId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => toBooking(d.id, d.data() as Record<string, unknown>)));
  });
}

export function onCustomerBookings(
  customerId: string,
  callback: (bookings: Booking[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, BOOKINGS),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => toBooking(d.id, d.data() as Record<string, unknown>)));
  });
}

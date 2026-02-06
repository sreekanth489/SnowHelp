import {
  addDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  Timestamp,
  doc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { Review } from '../types';

const REVIEWS = 'reviews';
const PROVIDERS = 'providers';

function toReview(id: string, data: Record<string, unknown>): Review {
  return {
    id,
    bookingId: data.bookingId as string,
    customerId: data.customerId as string,
    providerId: data.providerId as string,
    rating: data.rating as number,
    comment: data.comment as string,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    customerName: data.customerName as string | undefined,
  };
}

export async function createReview(
  review: Omit<Review, 'id' | 'createdAt'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, REVIEWS), {
    ...review,
    createdAt: Timestamp.now(),
  });

  // Update provider's average rating
  const providerRef = doc(db, PROVIDERS, review.providerId);
  const providerSnap = await getDoc(providerRef);
  if (providerSnap.exists()) {
    const data = providerSnap.data();
    const currentRating = (data.rating as number) || 0;
    const currentCount = (data.reviewCount as number) || 0;
    const newCount = currentCount + 1;
    const newRating = (currentRating * currentCount + review.rating) / newCount;
    await updateDoc(providerRef, {
      rating: Math.round(newRating * 10) / 10,
      reviewCount: newCount,
    });
  }

  return docRef.id;
}

export async function getProviderReviews(providerId: string): Promise<Review[]> {
  const q = query(
    collection(db, REVIEWS),
    where('providerId', '==', providerId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toReview(d.id, d.data() as Record<string, unknown>));
}

export async function hasReviewedBooking(bookingId: string): Promise<boolean> {
  const q = query(
    collection(db, REVIEWS),
    where('bookingId', '==', bookingId),
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

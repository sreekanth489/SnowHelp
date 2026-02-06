import { useState, useEffect } from 'react';
import {
  onCustomerBookings,
  onProviderBookings,
} from '../services/bookingService';
import { Booking } from '../types';

export function useCustomerBookings(customerId: string | undefined) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!customerId) return;
    setLoading(true);
    const unsubscribe = onCustomerBookings(customerId, (data) => {
      setBookings(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [customerId]);

  return { bookings, loading };
}

export function useProviderBookings(providerId: string | undefined) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!providerId) return;
    setLoading(true);
    const unsubscribe = onProviderBookings(providerId, (data) => {
      setBookings(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [providerId]);

  return { bookings, loading };
}

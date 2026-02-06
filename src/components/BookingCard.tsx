import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Booking } from '../types';

interface BookingCardProps {
  booking: Booking;
  showProvider?: boolean;
  onPress?: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#FF9800',
  accepted: '#4CAF50',
  declined: '#F44336',
  completed: '#2196F3',
  cancelled: '#9E9E9E',
};

const SERVICE_LABELS: Record<string, string> = {
  driveway: 'Driveway',
  sidewalk: 'Sidewalk',
  fullProperty: 'Full Property',
};

export default function BookingCard({ booking, showProvider = true, onPress }: BookingCardProps) {
  const date = booking.scheduledDate instanceof Date
    ? booking.scheduledDate
    : new Date(booking.scheduledDate);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.service}>{SERVICE_LABELS[booking.serviceType]}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: STATUS_COLORS[booking.status] || '#9E9E9E' },
          ]}
        >
          <Text style={styles.statusText}>{booking.status.toUpperCase()}</Text>
        </View>
      </View>
      {showProvider && booking.providerName && (
        <Text style={styles.subtext}>Provider: {booking.providerName}</Text>
      )}
      {!showProvider && booking.customerName && (
        <Text style={styles.subtext}>Customer: {booking.customerName}</Text>
      )}
      <Text style={styles.subtext}>{booking.address}</Text>
      <Text style={styles.subtext}>{date.toLocaleDateString()}</Text>
      <Text style={styles.price}>${booking.price}</Text>
      {booking.notes ? <Text style={styles.notes}>{booking.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  service: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  subtext: {
    fontSize: 13,
    color: '#757575',
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginTop: 6,
  },
  notes: {
    fontSize: 13,
    color: '#616161',
    marginTop: 4,
    fontStyle: 'italic',
  },
});

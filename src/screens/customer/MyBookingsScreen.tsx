import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { useCustomerBookings } from '../../hooks/useBookings';
import { hasReviewedBooking } from '../../services/reviewService';
import { Booking } from '../../types';
import BookingCard from '../../components/BookingCard';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'MyBookings'>;

export default function MyBookingsScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const { bookings, loading } = useCustomerBookings(profile?.uid);
  const [reviewedMap, setReviewedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const checkReviews = async () => {
      const completedBookings = bookings.filter(
        (b) => b.status === 'completed',
      );
      const results: Record<string, boolean> = {};
      await Promise.all(
        completedBookings.map(async (booking) => {
          results[booking.id] = await hasReviewedBooking(booking.id);
        }),
      );
      setReviewedMap(results);
    };

    if (bookings.length > 0) {
      checkReviews();
    }
  }, [bookings]);

  const handleLeaveReview = useCallback(
    (booking: Booking) => {
      navigation.navigate('ReviewScreen', {
        bookingId: booking.id,
        providerId: booking.providerId,
      });
    },
    [navigation],
  );

  const renderBooking = useCallback(
    ({ item }: { item: Booking }) => {
      const isCompleted = item.status === 'completed';
      const hasReviewed = reviewedMap[item.id];
      const showReviewButton = isCompleted && !hasReviewed;

      return (
        <View>
          <BookingCard booking={item} showProvider={true} />
          {showReviewButton && (
            <TouchableOpacity
              style={styles.reviewButton}
              onPress={() => handleLeaveReview(item)}
            >
              <Text style={styles.reviewButtonText}>Leave Review</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    },
    [reviewedMap, handleLeaveReview],
  );

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>&#x1F4CB;</Text>
        <Text style={styles.emptyTitle}>No Bookings Yet</Text>
        <Text style={styles.emptySubtitle}>
          Your bookings will appear here once you book a snow removal service.
        </Text>
      </View>
    );
  }, [loading]);

  if (loading && bookings.length === 0) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBooking}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          bookings.length === 0 ? styles.emptyList : styles.list
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
  },
  reviewButton: {
    backgroundColor: '#2196F3',
    marginHorizontal: 32,
    marginTop: -2,
    marginBottom: 8,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  reviewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 20,
  },
});

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { useProviderBookings } from '../../hooks/useBookings';
import { updateBookingStatus } from '../../services/bookingService';
import { Booking, BookingStatus } from '../../types';
import BookingCard from '../../components/BookingCard';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'BookingRequests'>;

type FilterTab = 'pending' | 'active' | 'completed';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

export default function BookingRequestsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { bookings, loading } = useProviderBookings(user?.uid);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('pending');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredBookings = bookings.filter((b) => {
    switch (activeFilter) {
      case 'pending':
        return b.status === 'pending';
      case 'active':
        return b.status === 'accepted';
      case 'completed':
        return b.status === 'completed' || b.status === 'declined' || b.status === 'cancelled';
      default:
        return true;
    }
  });

  const handleStatusUpdate = useCallback(
    async (bookingId: string, newStatus: BookingStatus, confirmMessage: string) => {
      Alert.alert(
        'Confirm Action',
        confirmMessage,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Yes',
            onPress: async () => {
              setUpdatingId(bookingId);
              try {
                await updateBookingStatus(bookingId, newStatus);
              } catch (error: any) {
                const message = error?.message ?? 'Failed to update booking status.';
                Alert.alert('Error', message);
              } finally {
                setUpdatingId(null);
              }
            },
          },
        ],
      );
    },
    [],
  );

  const handleAccept = useCallback(
    (bookingId: string) => {
      handleStatusUpdate(
        bookingId,
        'accepted',
        'Are you sure you want to accept this booking request?',
      );
    },
    [handleStatusUpdate],
  );

  const handleDecline = useCallback(
    (bookingId: string) => {
      handleStatusUpdate(
        bookingId,
        'declined',
        'Are you sure you want to decline this booking request?',
      );
    },
    [handleStatusUpdate],
  );

  const handleComplete = useCallback(
    (bookingId: string) => {
      handleStatusUpdate(
        bookingId,
        'completed',
        'Mark this booking as completed?',
      );
    },
    [handleStatusUpdate],
  );

  const renderBookingItem = useCallback(
    ({ item }: { item: Booking }) => {
      const isUpdating = updatingId === item.id;

      return (
        <View>
          <BookingCard booking={item} showProvider={false} />
          <View style={styles.actionRow}>
            {item.status === 'pending' && (
              <>
                <Button
                  title="Accept"
                  onPress={() => handleAccept(item.id)}
                  loading={isUpdating}
                  disabled={isUpdating}
                  style={styles.actionButton}
                />
                <Button
                  title="Decline"
                  onPress={() => handleDecline(item.id)}
                  loading={isUpdating}
                  disabled={isUpdating}
                  variant="danger"
                  style={styles.actionButton}
                />
              </>
            )}
            {item.status === 'accepted' && (
              <Button
                title="Mark Complete"
                onPress={() => handleComplete(item.id)}
                loading={isUpdating}
                disabled={isUpdating}
                style={styles.actionButton}
              />
            )}
          </View>
        </View>
      );
    },
    [updatingId, handleAccept, handleDecline, handleComplete],
  );

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    const messages: Record<FilterTab, string> = {
      pending: 'No pending booking requests.',
      active: 'No active bookings right now.',
      completed: 'No completed bookings yet.',
    };
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Nothing Here</Text>
        <Text style={styles.emptySubtitle}>{messages[activeFilter]}</Text>
      </View>
    );
  }, [loading, activeFilter]);

  if (loading && bookings.length === 0) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.filterTab,
              activeFilter === tab.key && styles.filterTabActive,
            ]}
            onPress={() => setActiveFilter(tab.key)}
          >
            <Text
              style={[
                styles.filterTabText,
                activeFilter === tab.key && styles.filterTabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBookingItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          filteredBookings.length === 0 ? styles.emptyList : styles.list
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
  filterRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#2196F3',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
  },
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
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

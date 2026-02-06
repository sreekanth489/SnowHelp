import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { useProviderBookings } from '../../hooks/useBookings';
import { getProviderProfile } from '../../services/providerService';
import { Provider } from '../../types';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'Dashboard'>;

export default function DashboardScreen({ navigation }: Props) {
  const { user, profile } = useAuth();
  const { bookings, loading: bookingsLoading } = useProviderBookings(user?.uid);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProvider = useCallback(async () => {
    if (!user?.uid) return;
    try {
      const data = await getProviderProfile(user.uid);
      setProvider(data);
    } catch {
      // Provider profile may not exist yet
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      fetchProvider();
    }, [fetchProvider]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProvider();
    setRefreshing(false);
  }, [fetchProvider]);

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'accepted',
  ).length;

  const displayName =
    provider?.displayName || profile?.displayName || 'Provider';
  const averageRating = provider?.rating ?? 0;
  const totalReviews = provider?.reviewCount ?? 0;

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor="#2196F3"
          colors={['#2196F3']}
        />
      }
    >
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.nameText}>{displayName}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {bookingsLoading ? '...' : activeBookingsCount}
          </Text>
          <Text style={styles.statLabel}>Active Bookings</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {averageRating > 0 ? averageRating.toFixed(1) : '--'}
          </Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalReviews}</Text>
          <Text style={styles.statLabel}>Reviews</Text>
        </View>
      </View>

      {!provider && (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Complete Your Profile</Text>
          <Text style={styles.infoSubtitle}>
            Set up your provider profile to start receiving booking requests.
          </Text>
        </View>
      )}

      {provider && !provider.isActive && (
        <View style={[styles.infoCard, styles.warningCard]}>
          <Text style={styles.infoTitle}>Profile Inactive</Text>
          <Text style={styles.infoSubtitle}>
            Your profile is currently hidden from customers. Edit your profile
            to activate it.
          </Text>
        </View>
      )}

      <Button
        title="Edit Profile"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.editButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  welcomeSection: {
    backgroundColor: '#2196F3',
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  welcomeText: {
    fontSize: 16,
    color: '#E3F2FD',
  },
  nameText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: -16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  infoSubtitle: {
    fontSize: 14,
    color: '#757575',
    marginTop: 6,
    lineHeight: 20,
  },
  editButton: {
    marginHorizontal: 16,
    marginTop: 24,
  },
});

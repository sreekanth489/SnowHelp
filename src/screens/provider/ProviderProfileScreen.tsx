import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { getProviderProfile } from '../../services/providerService';
import { signOut } from '../../services/authService';
import { Provider, Availability } from '../../types';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'ProviderProfile'>;

const DAY_LABELS: { key: keyof Availability; label: string }[] = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
];

export default function ProviderProfileScreen({ navigation }: Props) {
  const { user, profile } = useAuth();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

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

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      setSigningOut(false);
    }
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  const displayName = provider?.displayName || profile?.displayName || 'Provider';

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
      <View style={styles.profileHeader}>
        {provider?.photoURL ? (
          <Image source={{ uri: provider.photoURL }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.name}>{displayName}</Text>
        {provider?.isActive ? (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>Active</Text>
          </View>
        ) : (
          <View style={[styles.activeBadge, styles.inactiveBadge]}>
            <Text style={styles.activeBadgeText}>Inactive</Text>
          </View>
        )}
      </View>

      {provider && (
        <>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingValue}>
              {provider.rating > 0 ? provider.rating.toFixed(1) : '--'}
            </Text>
            <Text style={styles.ratingLabel}>
              {provider.reviewCount} {provider.reviewCount === 1 ? 'review' : 'reviews'}
            </Text>
          </View>

          {provider.bio ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>About</Text>
              <Text style={styles.cardText}>{provider.bio}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Pricing</Text>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Driveway</Text>
              <Text style={styles.pricingValue}>${provider.pricing.driveway}</Text>
            </View>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Sidewalk</Text>
              <Text style={styles.pricingValue}>${provider.pricing.sidewalk}</Text>
            </View>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Full Property</Text>
              <Text style={styles.pricingValue}>${provider.pricing.fullProperty}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Availability</Text>
            {DAY_LABELS.map((day) => (
              <View key={day.key} style={styles.availabilityRow}>
                <Text style={styles.dayLabel}>{day.label}</Text>
                <Text
                  style={[
                    styles.dayStatus,
                    provider.availability[day.key]
                      ? styles.dayAvailable
                      : styles.dayUnavailable,
                  ]}
                >
                  {provider.availability[day.key] ? 'Available' : 'Unavailable'}
                </Text>
              </View>
            ))}
          </View>

          {provider.serviceArea ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Service Area</Text>
              <Text style={styles.cardText}>{provider.serviceArea}</Text>
            </View>
          ) : null}

          {provider.phone ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Phone</Text>
              <Text style={styles.cardText}>{provider.phone}</Text>
            </View>
          ) : null}
        </>
      )}

      {!provider && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>No Profile Yet</Text>
          <Text style={styles.cardText}>
            You have not set up your provider profile. Tap "Edit Profile" to get
            started.
          </Text>
        </View>
      )}

      <Button
        title="Edit Profile"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.editButton}
      />

      <Button
        title="Sign Out"
        onPress={handleSignOut}
        loading={signingOut}
        disabled={signingOut}
        variant="danger"
        style={styles.signOutButton}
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
    paddingBottom: 40,
  },
  profileHeader: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 14,
  },
  avatarPlaceholder: {
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 8,
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  inactiveBadge: {
    backgroundColor: '#9E9E9E',
  },
  activeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  ratingValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2196F3',
  },
  ratingLabel: {
    fontSize: 14,
    color: '#757575',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 10,
  },
  cardText: {
    fontSize: 14,
    color: '#616161',
    lineHeight: 20,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  pricingLabel: {
    fontSize: 14,
    color: '#616161',
  },
  pricingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  availabilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  dayLabel: {
    fontSize: 14,
    color: '#616161',
  },
  dayStatus: {
    fontSize: 13,
    fontWeight: '500',
  },
  dayAvailable: {
    color: '#4CAF50',
  },
  dayUnavailable: {
    color: '#9E9E9E',
  },
  editButton: {
    marginHorizontal: 16,
    marginTop: 24,
  },
  signOutButton: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
});

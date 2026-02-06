import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Provider, Availability } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useReviews } from '../../hooks/useReviews';
import { getOrCreateChat } from '../../services/chatService';
import RatingStars from '../../components/RatingStars';
import ReviewCard from '../../components/ReviewCard';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'ProviderDetail'>;

const DAYS: { key: keyof Availability; label: string }[] = [
  { key: 'monday', label: 'Mon' },
  { key: 'tuesday', label: 'Tue' },
  { key: 'wednesday', label: 'Wed' },
  { key: 'thursday', label: 'Thu' },
  { key: 'friday', label: 'Fri' },
  { key: 'saturday', label: 'Sat' },
  { key: 'sunday', label: 'Sun' },
];

export default function ProviderDetailScreen({ route, navigation }: Props) {
  const { provider } = route.params as { provider: Provider };
  const { profile } = useAuth();
  const { reviews, loading: reviewsLoading } = useReviews(provider.uid);

  const handleBookNow = useCallback(() => {
    navigation.navigate('Booking', { provider });
  }, [navigation, provider]);

  const handleChat = useCallback(async () => {
    if (!profile) return;
    try {
      const chatId = await getOrCreateChat(profile.uid, provider.uid);
      navigation.navigate('ChatScreen', {
        chatId,
        otherUserName: provider.displayName,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to open chat';
      console.error(message);
    }
  }, [profile, provider, navigation]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Provider Header */}
      <View style={styles.headerCard}>
        <Image
          source={
            provider.photoURL
              ? { uri: provider.photoURL }
              : require('../../../assets/default-avatar.png')
          }
          style={styles.avatar}
        />
        <Text style={styles.name}>{provider.displayName}</Text>
        <Text style={styles.serviceArea}>{provider.serviceArea}</Text>
        <View style={styles.ratingRow}>
          <RatingStars rating={provider.rating} size={20} />
          <Text style={styles.ratingText}>
            {provider.rating.toFixed(1)} ({provider.reviewCount} reviews)
          </Text>
        </View>
        {provider.bio ? <Text style={styles.bio}>{provider.bio}</Text> : null}
      </View>

      {/* Pricing Table */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Pricing</Text>
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Driveway</Text>
          <Text style={styles.pricingValue}>${provider.pricing.driveway}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Sidewalk</Text>
          <Text style={styles.pricingValue}>${provider.pricing.sidewalk}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.pricingRow}>
          <Text style={styles.pricingLabel}>Full Property</Text>
          <Text style={styles.pricingValue}>
            ${provider.pricing.fullProperty}
          </Text>
        </View>
      </View>

      {/* Availability Grid */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Availability</Text>
        <View style={styles.availabilityGrid}>
          {DAYS.map(({ key, label }) => {
            const available = provider.availability[key];
            return (
              <View key={key} style={styles.dayItem}>
                <View
                  style={[
                    styles.dayIndicator,
                    {
                      backgroundColor: available ? '#4CAF50' : '#F44336',
                    },
                  ]}
                />
                <Text style={styles.dayLabel}>{label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <Button title="Book Now" onPress={handleBookNow} />
        <Button
          title="Chat with Provider"
          onPress={handleChat}
          variant="secondary"
        />
      </View>

      {/* Reviews Section */}
      <View style={styles.reviewsSection}>
        <Text style={styles.sectionTitle}>
          Reviews ({provider.reviewCount})
        </Text>
        {reviewsLoading ? (
          <LoadingSpinner />
        ) : reviews.length === 0 ? (
          <Text style={styles.noReviewsText}>No reviews yet.</Text>
        ) : (
          reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E0E0E0',
    marginBottom: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212121',
  },
  serviceArea: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#616161',
    marginLeft: 8,
  },
  bio: {
    fontSize: 14,
    color: '#616161',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  sectionCard: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 12,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  pricingLabel: {
    fontSize: 15,
    color: '#424242',
  },
  pricingValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  availabilityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
  },
  dayIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: 6,
  },
  dayLabel: {
    fontSize: 12,
    color: '#616161',
    fontWeight: '500',
  },
  actionContainer: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  reviewsSection: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  noReviewsText: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
    paddingVertical: 16,
  },
  bottomSpacer: {
    height: 32,
  },
});

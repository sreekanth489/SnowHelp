import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { createReview } from '../../services/reviewService';
import RatingStars from '../../components/RatingStars';
import Button from '../../components/Button';

type Props = NativeStackScreenProps<any, 'ReviewScreen'>;

export default function ReviewScreen({ route, navigation }: Props) {
  const { bookingId, providerId } = route.params as {
    bookingId: string;
    providerId: string;
  };
  const { profile } = useAuth();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!profile) {
      Alert.alert('Error', 'You must be logged in to leave a review.');
      return;
    }

    if (rating === 0) {
      Alert.alert('Validation Error', 'Please select a star rating.');
      return;
    }

    setLoading(true);
    try {
      await createReview({
        bookingId,
        customerId: profile.uid,
        providerId,
        rating,
        comment: comment.trim(),
        customerName: profile.displayName,
      });

      Alert.alert('Review Submitted', 'Thank you for your feedback!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to submit review';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }, [profile, rating, comment, bookingId, providerId, navigation]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Rating Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>How was the service?</Text>
          <Text style={styles.subtitle}>Tap a star to rate</Text>
          <View style={styles.starsContainer}>
            <RatingStars
              rating={rating}
              size={40}
              interactive={true}
              onRate={setRating}
            />
          </View>
          {rating > 0 && (
            <Text style={styles.ratingLabel}>
              {rating === 1
                ? 'Poor'
                : rating === 2
                  ? 'Below Average'
                  : rating === 3
                    ? 'Average'
                    : rating === 4
                      ? 'Good'
                      : 'Excellent'}
            </Text>
          )}
        </View>

        {/* Comment Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Write a Review</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Share your experience..."
            placeholderTextColor="#9E9E9E"
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{comment.length}/500</Text>
        </View>

        {/* Submit Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Submit Review"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading || rating === 0}
          />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContent: {
    paddingVertical: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 20,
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#9E9E9E',
    marginBottom: 16,
  },
  starsContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  ratingLabel: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#2196F3',
    marginTop: 8,
  },
  commentInput: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#212121',
    height: 120,
    marginTop: 12,
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 6,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    marginTop: 4,
  },
  bottomSpacer: {
    height: 32,
  },
});

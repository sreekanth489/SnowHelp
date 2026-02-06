import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Review } from '../types';
import RatingStars from './RatingStars';

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const date = review.createdAt instanceof Date
    ? review.createdAt
    : new Date(review.createdAt);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.name}>{review.customerName || 'Customer'}</Text>
        <Text style={styles.date}>{date.toLocaleDateString()}</Text>
      </View>
      <RatingStars rating={review.rating} size={14} />
      {review.comment ? (
        <Text style={styles.comment}>{review.comment}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  date: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  comment: {
    fontSize: 13,
    color: '#616161',
    marginTop: 6,
  },
});

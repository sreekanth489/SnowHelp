import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Provider } from '../types';
import RatingStars from './RatingStars';

interface ProviderCardProps {
  provider: Provider;
  onPress: () => void;
}

export default function ProviderCard({ provider, onPress }: ProviderCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={
          provider.photoURL
            ? { uri: provider.photoURL }
            : require('../../assets/default-avatar.png')
        }
        style={styles.avatar}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{provider.displayName}</Text>
        <Text style={styles.area}>{provider.serviceArea}</Text>
        <View style={styles.ratingRow}>
          <RatingStars rating={provider.rating} size={14} />
          <Text style={styles.reviewCount}>({provider.reviewCount})</Text>
        </View>
        <Text style={styles.price}>
          From ${Math.min(
            provider.pricing.driveway,
            provider.pricing.sidewalk,
            provider.pricing.fullProperty,
          )}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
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
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E0E0E0',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  area: {
    fontSize: 13,
    color: '#757575',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  reviewCount: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginTop: 4,
  },
});

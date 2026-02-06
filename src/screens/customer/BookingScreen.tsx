import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Provider, ServiceType } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { createBooking } from '../../services/bookingService';
import Button from '../../components/Button';

type Props = NativeStackScreenProps<any, 'Booking'>;

const SERVICE_OPTIONS: { type: ServiceType; label: string }[] = [
  { type: 'driveway', label: 'Driveway' },
  { type: 'sidewalk', label: 'Sidewalk' },
  { type: 'fullProperty', label: 'Full Property' },
];

export default function BookingScreen({ route, navigation }: Props) {
  const { provider } = route.params as { provider: Provider };
  const { profile } = useAuth();

  const [serviceType, setServiceType] = useState<ServiceType>('driveway');
  const [scheduledDate, setScheduledDate] = useState('');
  const [address, setAddress] = useState(profile?.address ?? '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedPrice = useMemo(
    () => provider.pricing[serviceType],
    [provider.pricing, serviceType],
  );

  const handleConfirmBooking = useCallback(async () => {
    if (!profile) {
      Alert.alert('Error', 'You must be logged in to book a service.');
      return;
    }

    if (!scheduledDate.trim()) {
      Alert.alert('Validation Error', 'Please enter a scheduled date.');
      return;
    }

    // Basic date format validation (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(scheduledDate.trim())) {
      Alert.alert(
        'Validation Error',
        'Please enter a valid date in YYYY-MM-DD format.',
      );
      return;
    }

    const parsedDate = new Date(scheduledDate.trim());
    if (isNaN(parsedDate.getTime())) {
      Alert.alert('Validation Error', 'The date entered is not valid.');
      return;
    }

    if (!address.trim()) {
      Alert.alert('Validation Error', 'Please enter a service address.');
      return;
    }

    setLoading(true);
    try {
      await createBooking({
        customerId: profile.uid,
        providerId: provider.uid,
        serviceType,
        address: address.trim(),
        scheduledDate: parsedDate,
        status: 'pending',
        price: selectedPrice,
        notes: notes.trim(),
        providerName: provider.displayName,
        customerName: profile.displayName,
      });

      Alert.alert('Booking Confirmed', 'Your booking has been submitted successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to create booking';
      Alert.alert('Booking Error', message);
    } finally {
      setLoading(false);
    }
  }, [
    profile,
    scheduledDate,
    address,
    notes,
    serviceType,
    selectedPrice,
    provider,
    navigation,
  ]);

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
        {/* Provider Summary */}
        <View style={styles.card}>
          <Text style={styles.providerName}>{provider.displayName}</Text>
          <Text style={styles.providerArea}>{provider.serviceArea}</Text>
        </View>

        {/* Service Type Picker */}
        <View style={styles.card}>
          <Text style={styles.label}>Service Type</Text>
          <View style={styles.serviceOptions}>
            {SERVICE_OPTIONS.map((option) => {
              const isSelected = serviceType === option.type;
              const price = provider.pricing[option.type];
              return (
                <TouchableOpacity
                  key={option.type}
                  style={[
                    styles.serviceOption,
                    isSelected && styles.serviceOptionSelected,
                  ]}
                  onPress={() => setServiceType(option.type)}
                >
                  <Text
                    style={[
                      styles.serviceOptionLabel,
                      isSelected && styles.serviceOptionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.serviceOptionPrice,
                      isSelected && styles.serviceOptionPriceSelected,
                    ]}
                  >
                    ${price}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Date Input */}
        <View style={styles.card}>
          <Text style={styles.label}>Scheduled Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9E9E9E"
            value={scheduledDate}
            onChangeText={setScheduledDate}
            keyboardType="default"
            autoCapitalize="none"
          />
        </View>

        {/* Address Input */}
        <View style={styles.card}>
          <Text style={styles.label}>Service Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your address"
            placeholderTextColor="#9E9E9E"
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Notes Input */}
        <View style={styles.card}>
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Any special instructions..."
            placeholderTextColor="#9E9E9E"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Price Summary */}
        <View style={styles.priceCard}>
          <Text style={styles.priceSummaryLabel}>Total Price</Text>
          <Text style={styles.priceSummaryValue}>${selectedPrice}</Text>
        </View>

        {/* Confirm Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Confirm Booking"
            onPress={handleConfirmBooking}
            loading={loading}
            disabled={loading}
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
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  providerArea: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 10,
  },
  serviceOptions: {
    gap: 8,
  },
  serviceOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
    marginBottom: 8,
  },
  serviceOptionSelected: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  serviceOptionLabel: {
    fontSize: 15,
    color: '#424242',
    fontWeight: '500',
  },
  serviceOptionLabelSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  serviceOptionPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
  },
  serviceOptionPriceSelected: {
    color: '#2196F3',
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#212121',
  },
  notesInput: {
    height: 80,
    paddingTop: 12,
  },
  priceCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  priceSummaryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  priceSummaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2196F3',
  },
  buttonContainer: {
    paddingHorizontal: 16,
    marginTop: 4,
  },
  bottomSpacer: {
    height: 32,
  },
});

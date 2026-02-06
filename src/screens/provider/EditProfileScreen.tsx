import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Switch,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../hooks/useAuth';
import {
  getProviderProfile,
  createProviderProfile,
  updateProviderProfile,
  uploadProfilePhoto,
} from '../../services/providerService';
import { Provider, Availability } from '../../types';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'EditProfile'>;

const DAY_KEYS: { key: keyof Availability; label: string }[] = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
];

const DEFAULT_AVAILABILITY: Availability = {
  monday: false,
  tuesday: false,
  wednesday: false,
  thursday: false,
  friday: false,
  saturday: false,
  sunday: false,
};

const DEFAULT_PRICING = {
  driveway: '',
  sidewalk: '',
  fullProperty: '',
};

export default function EditProfileScreen({ navigation }: Props) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNewProfile, setIsNewProfile] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [availability, setAvailability] = useState<Availability>(DEFAULT_AVAILABILITY);
  const [pricing, setPricing] = useState(DEFAULT_PRICING);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.uid) return;
      try {
        const provider = await getProviderProfile(user.uid);
        if (provider) {
          setDisplayName(provider.displayName || '');
          setBio(provider.bio || '');
          setPhone(provider.phone || '');
          setServiceArea(provider.serviceArea || '');
          setPhotoURL(provider.photoURL || '');
          setIsActive(provider.isActive ?? true);
          setAvailability(provider.availability || DEFAULT_AVAILABILITY);
          setPricing({
            driveway: provider.pricing?.driveway?.toString() || '',
            sidewalk: provider.pricing?.sidewalk?.toString() || '',
            fullProperty: provider.pricing?.fullProperty?.toString() || '',
          });
          setIsNewProfile(false);
        } else {
          setDisplayName(profile?.displayName || '');
          setPhone(profile?.phone || '');
          setIsNewProfile(true);
        }
      } catch {
        setDisplayName(profile?.displayName || '');
        setIsNewProfile(true);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user?.uid, profile]);

  const handlePickPhoto = useCallback(async () => {
    if (!user?.uid) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        const uri = result.assets[0].uri;
        setPhotoURL(uri);
        try {
          const downloadURL = await uploadProfilePhoto(user.uid, uri);
          setPhotoURL(downloadURL);
        } catch (error: any) {
          const message = error?.message ?? 'Failed to upload photo.';
          Alert.alert('Upload Error', message);
        }
      }
    } catch (error: any) {
      const message = error?.message ?? 'Failed to open image picker.';
      Alert.alert('Error', message);
    }
  }, [user?.uid]);

  const toggleDay = useCallback((day: keyof Availability) => {
    setAvailability((prev) => ({ ...prev, [day]: !prev[day] }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!user?.uid) return;

    if (!displayName.trim()) {
      Alert.alert('Validation Error', 'Please enter your display name.');
      return;
    }

    setSaving(true);
    try {
      const providerData: Provider = {
        uid: user.uid,
        displayName: displayName.trim(),
        photoURL,
        bio: bio.trim(),
        phone: phone.trim(),
        serviceArea: serviceArea.trim(),
        pricing: {
          driveway: parseFloat(pricing.driveway) || 0,
          sidewalk: parseFloat(pricing.sidewalk) || 0,
          fullProperty: parseFloat(pricing.fullProperty) || 0,
        },
        availability,
        rating: 0,
        reviewCount: 0,
        createdAt: new Date(),
        isActive,
      };

      if (isNewProfile) {
        await createProviderProfile(providerData);
      } else {
        const { uid, rating, reviewCount, createdAt, ...updateData } = providerData;
        await updateProviderProfile(user.uid, updateData);
      }

      Alert.alert('Success', 'Profile saved successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      const message = error?.message ?? 'Failed to save profile.';
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  }, [
    user?.uid,
    displayName,
    bio,
    phone,
    serviceArea,
    photoURL,
    isActive,
    availability,
    pricing,
    isNewProfile,
    navigation,
  ]);

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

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
        <TouchableOpacity
          style={styles.photoContainer}
          onPress={handlePickPhoto}
          activeOpacity={0.7}
        >
          {photoURL ? (
            <Image source={{ uri: photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarText}>
                {displayName ? displayName.charAt(0).toUpperCase() : '+'}
              </Text>
            </View>
          )}
          <Text style={styles.photoHint}>Tap to change photo</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor="#9E9E9E"
            value={displayName}
            onChangeText={setDisplayName}
          />

          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tell customers about yourself and your service..."
            placeholderTextColor="#9E9E9E"
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={styles.input}
            placeholder="(555) 123-4567"
            placeholderTextColor="#9E9E9E"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Service Area</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Downtown, North Side"
            placeholderTextColor="#9E9E9E"
            value={serviceArea}
            onChangeText={setServiceArea}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pricing</Text>

          <Text style={styles.label}>Driveway ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#9E9E9E"
            value={pricing.driveway}
            onChangeText={(val) => setPricing((prev) => ({ ...prev, driveway: val }))}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Sidewalk ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#9E9E9E"
            value={pricing.sidewalk}
            onChangeText={(val) => setPricing((prev) => ({ ...prev, sidewalk: val }))}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Full Property ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#9E9E9E"
            value={pricing.fullProperty}
            onChangeText={(val) => setPricing((prev) => ({ ...prev, fullProperty: val }))}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Availability</Text>
          {DAY_KEYS.map((day) => (
            <View key={day.key} style={styles.switchRow}>
              <Text style={styles.switchLabel}>{day.label}</Text>
              <Switch
                value={availability[day.key]}
                onValueChange={() => toggleDay(day.key)}
                trackColor={{ false: '#E0E0E0', true: '#90CAF9' }}
                thumbColor={availability[day.key] ? '#2196F3' : '#BDBDBD'}
              />
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <Text style={styles.sectionTitle}>Profile Active</Text>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: '#E0E0E0', true: '#90CAF9' }}
              thumbColor={isActive ? '#2196F3' : '#BDBDBD'}
            />
          </View>
          <Text style={styles.activeHint}>
            When active, customers can find and book your services.
          </Text>
        </View>

        <Button
          title={saving ? 'Saving...' : 'Save Profile'}
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
        />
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
    paddingBottom: 40,
  },
  photoContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#FFFFFF',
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
  photoHint: {
    fontSize: 13,
    color: '#2196F3',
    marginTop: 10,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#616161',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#212121',
  },
  textArea: {
    minHeight: 90,
    paddingTop: 12,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  switchLabel: {
    fontSize: 15,
    color: '#424242',
  },
  activeHint: {
    fontSize: 13,
    color: '#9E9E9E',
    marginTop: 8,
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 24,
  },
});

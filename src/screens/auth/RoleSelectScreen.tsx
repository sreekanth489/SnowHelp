import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { setUserRole } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { UserRole } from '../../types';

type RoleSelectParams = {
  uid: string;
  email: string;
  displayName: string;
};

type Props = NativeStackScreenProps<any, 'RoleSelect'>;

export default function RoleSelectScreen({ route }: Props) {
  const { uid, email, displayName } = route.params as RoleSelectParams;
  const { refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSelectRole = async (role: UserRole) => {
    setLoading(true);
    try {
      await setUserRole(uid, email, displayName, role);
      await refreshProfile();
    } catch (error: any) {
      const message =
        error?.message ?? 'Failed to set role. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Choose Your Role</Text>
          <Text style={styles.headerSubtitle}>
            How will you use SnowHelp?
          </Text>
        </View>

        <View style={styles.cardContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2196F3" />
              <Text style={styles.loadingText}>Setting up your account...</Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.roleCard}
                onPress={() => handleSelectRole('customer')}
                activeOpacity={0.7}
              >
                <Text style={styles.roleIcon}>&#10052;</Text>
                <Text style={styles.roleTitle}>Customer</Text>
                <Text style={styles.roleDescription}>
                  I need help removing snow from my property. Find and book
                  trusted snow removal providers in my area.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.roleCard}
                onPress={() => handleSelectRole('provider')}
                activeOpacity={0.7}
              >
                <Text style={styles.roleIcon}>&#9731;</Text>
                <Text style={styles.roleTitle}>Provider</Text>
                <Text style={styles.roleDescription}>
                  I offer snow removal services. Set my availability, pricing,
                  and manage bookings from customers.
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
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
    flexGrow: 1,
  },
  header: {
    backgroundColor: '#2196F3',
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    marginTop: 8,
  },
  cardContainer: {
    paddingHorizontal: 24,
    marginTop: -20,
  },
  roleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  roleIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 10,
  },
  roleDescription: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
  },
});

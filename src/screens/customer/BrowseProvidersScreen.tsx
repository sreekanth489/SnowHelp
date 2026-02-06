import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useProviders } from '../../hooks/useProviders';
import { Provider } from '../../types';
import ProviderCard from '../../components/ProviderCard';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'BrowseProviders'>;

export default function BrowseProvidersScreen({ navigation }: Props) {
  const { providers, loading, fetchProviders } = useProviders();
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const handleSearch = useCallback(
    (text: string) => {
      setSearchText(text);
      const trimmed = text.trim();
      if (trimmed.length > 0) {
        fetchProviders(trimmed);
      } else {
        fetchProviders();
      }
    },
    [fetchProviders],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const trimmed = searchText.trim();
    if (trimmed.length > 0) {
      await fetchProviders(trimmed);
    } else {
      await fetchProviders();
    }
    setRefreshing(false);
  }, [fetchProviders, searchText]);

  const handleProviderPress = useCallback(
    (provider: Provider) => {
      navigation.navigate('ProviderDetail', { provider });
    },
    [navigation],
  );

  const renderProvider = useCallback(
    ({ item }: { item: Provider }) => (
      <ProviderCard
        provider={item}
        onPress={() => handleProviderPress(item)}
      />
    ),
    [handleProviderPress],
  );

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>&#x2744;</Text>
        <Text style={styles.emptyTitle}>No Providers Found</Text>
        <Text style={styles.emptySubtitle}>
          {searchText.trim()
            ? `No providers found in "${searchText.trim()}". Try a different area.`
            : 'No providers are currently available. Pull down to refresh.'}
        </Text>
      </View>
    );
  }, [loading, searchText]);

  if (loading && providers.length === 0 && !refreshing) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by service area..."
          placeholderTextColor="#9E9E9E"
          value={searchText}
          onChangeText={handleSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={providers}
        keyExtractor={(item) => item.uid}
        renderItem={renderProvider}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          providers.length === 0 ? styles.emptyList : styles.list
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#2196F3"
            colors={['#2196F3']}
          />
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
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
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

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { useChatList } from '../../hooks/useChat';
import { getUserProfile } from '../../services/authService';
import { Chat } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'ChatList'>;

interface ChatWithUserInfo extends Chat {
  otherUserName: string;
}

export default function ChatListScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const { chats, loading, refresh } = useChatList(profile?.uid);
  const [enrichedChats, setEnrichedChats] = useState<ChatWithUserInfo[]>([]);
  const [enriching, setEnriching] = useState(false);

  // Refresh the chat list when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Enrich chats with the other user's display name
  useEffect(() => {
    const enrichChats = async () => {
      if (!profile || chats.length === 0) {
        setEnrichedChats([]);
        return;
      }

      setEnriching(true);
      try {
        const enriched = await Promise.all(
          chats.map(async (chat) => {
            const otherUserId = chat.participants.find(
              (id) => id !== profile.uid,
            );
            let otherUserName = 'Unknown User';
            if (otherUserId) {
              try {
                const otherProfile = await getUserProfile(otherUserId);
                if (otherProfile) {
                  otherUserName = otherProfile.displayName;
                }
              } catch {
                // Keep default name on error
              }
            }
            return { ...chat, otherUserName };
          }),
        );
        setEnrichedChats(enriched);
      } finally {
        setEnriching(false);
      }
    };

    enrichChats();
  }, [chats, profile]);

  const handleChatPress = useCallback(
    (chat: ChatWithUserInfo) => {
      navigation.navigate('ChatScreen', {
        chatId: chat.id,
        otherUserName: chat.otherUserName,
      });
    },
    [navigation],
  );

  const formatTime = useCallback((date: Date) => {
    const d = date instanceof Date ? date : new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return d.toLocaleDateString([], { weekday: 'short' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }, []);

  const renderChat = useCallback(
    ({ item }: { item: ChatWithUserInfo }) => (
      <TouchableOpacity
        style={styles.chatRow}
        onPress={() => handleChatPress(item)}
      >
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {item.otherUserName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatName} numberOfLines={1}>
              {item.otherUserName}
            </Text>
            <Text style={styles.chatTime}>
              {formatTime(item.lastMessageAt)}
            </Text>
          </View>
          <Text style={styles.chatLastMessage} numberOfLines={1}>
            {item.lastMessage || 'No messages yet'}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [handleChatPress, formatTime],
  );

  const renderEmpty = useCallback(() => {
    if (loading || enriching) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>&#x1F4AC;</Text>
        <Text style={styles.emptyTitle}>No Conversations</Text>
        <Text style={styles.emptySubtitle}>
          Start a conversation by visiting a provider's profile and tapping
          "Chat with Provider".
        </Text>
      </View>
    );
  }, [loading, enriching]);

  if ((loading || enriching) && enrichedChats.length === 0) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={enrichedChats}
        keyExtractor={(item) => item.id}
        renderItem={renderChat}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          enrichedChats.length === 0 ? styles.emptyList : styles.list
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
  list: {
    paddingVertical: 4,
  },
  emptyList: {
    flexGrow: 1,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    flex: 1,
    marginRight: 8,
  },
  chatTime: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  chatLastMessage: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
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

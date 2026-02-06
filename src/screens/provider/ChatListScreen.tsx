import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { useChatList } from '../../hooks/useChat';
import { getUserProfile } from '../../services/authService';
import { Chat } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

type Props = NativeStackScreenProps<any, 'ChatList'>;

export default function ChatListScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { chats, loading, refresh } = useChatList(user?.uid);
  const [otherUserNames, setOtherUserNames] = useState<Record<string, string>>({});

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const fetchNames = async () => {
      if (!user?.uid || chats.length === 0) return;
      const names: Record<string, string> = {};
      const promises = chats.map(async (chat) => {
        const otherUserId = chat.participants.find((p) => p !== user.uid);
        if (otherUserId && !otherUserNames[otherUserId]) {
          try {
            const profile = await getUserProfile(otherUserId);
            names[otherUserId] = profile?.displayName ?? 'Unknown User';
          } catch {
            names[otherUserId] = 'Unknown User';
          }
        }
      });
      await Promise.all(promises);
      if (Object.keys(names).length > 0) {
        setOtherUserNames((prev) => ({ ...prev, ...names }));
      }
    };
    fetchNames();
  }, [chats, user?.uid]);

  const getOtherUserId = useCallback(
    (chat: Chat): string => {
      return chat.participants.find((p) => p !== user?.uid) ?? '';
    },
    [user?.uid],
  );

  const getOtherUserName = useCallback(
    (chat: Chat): string => {
      const otherUserId = getOtherUserId(chat);
      return otherUserNames[otherUserId] ?? chat.otherUserName ?? 'Unknown User';
    },
    [getOtherUserId, otherUserNames],
  );

  const formatTime = useCallback((date: Date): string => {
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

  const handleChatPress = useCallback(
    (chat: Chat) => {
      const otherUserName = getOtherUserName(chat);
      navigation.navigate('Chat', {
        chatId: chat.id,
        otherUserName,
      });
    },
    [navigation, getOtherUserName],
  );

  const renderChatItem = useCallback(
    ({ item }: { item: Chat }) => {
      const otherUserName = getOtherUserName(item);
      const timeLabel = formatTime(item.lastMessageAt);

      return (
        <TouchableOpacity
          style={styles.chatItem}
          onPress={() => handleChatPress(item)}
          activeOpacity={0.7}
        >
          <View style={styles.avatar}>
            {item.otherUserPhoto ? (
              <Image source={{ uri: item.otherUserPhoto }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {otherUserName.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
          <View style={styles.chatContent}>
            <View style={styles.chatHeader}>
              <Text style={styles.chatName} numberOfLines={1}>
                {otherUserName}
              </Text>
              <Text style={styles.chatTime}>{timeLabel}</Text>
            </View>
            <Text style={styles.chatMessage} numberOfLines={1}>
              {item.lastMessage || 'No messages yet'}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [getOtherUserName, formatTime, handleChatPress],
  );

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Conversations Yet</Text>
        <Text style={styles.emptySubtitle}>
          When customers message you about bookings, their conversations will
          appear here.
        </Text>
      </View>
    );
  }, [loading]);

  if (loading && chats.length === 0) {
    return (
      <View style={styles.container}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={renderChatItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          chats.length === 0 ? styles.emptyList : styles.list
        }
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  chatContent: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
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
  chatMessage: {
    fontSize: 14,
    color: '#757575',
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 80,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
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

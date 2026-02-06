import {
  doc,
  setDoc,
  getDocs,
  addDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { Chat, Message } from '../types';

function getChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}

export async function getOrCreateChat(
  userId1: string,
  userId2: string,
): Promise<string> {
  const chatId = getChatId(userId1, userId2);
  const chatRef = doc(db, 'chats', chatId);
  await setDoc(
    chatRef,
    {
      participants: [userId1, userId2].sort(),
      lastMessage: '',
      lastMessageAt: Timestamp.now(),
    },
    { merge: true },
  );
  return chatId;
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string,
): Promise<void> {
  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderId,
    text,
    createdAt: Timestamp.now(),
  });
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: text,
    lastMessageAt: Timestamp.now(),
  });
}

export function onMessages(
  chatId: string,
  callback: (messages: Message[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc'),
  );
  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          senderId: data.senderId,
          text: data.text,
          createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
        };
      }),
    );
  });
}

export async function getUserChats(userId: string): Promise<Chat[]> {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      participants: data.participants,
      lastMessage: data.lastMessage,
      lastMessageAt: (data.lastMessageAt as Timestamp)?.toDate?.() ?? new Date(),
    };
  });
}

export { getChatId };

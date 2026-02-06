import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import BrowseProvidersScreen from '../screens/customer/BrowseProvidersScreen';
import ProviderDetailScreen from '../screens/customer/ProviderDetailScreen';
import BookingScreen from '../screens/customer/BookingScreen';
import MyBookingsScreen from '../screens/customer/MyBookingsScreen';
import ChatListScreen from '../screens/customer/ChatListScreen';
import ChatScreen from '../screens/customer/ChatScreen';
import ReviewScreen from '../screens/customer/ReviewScreen';
import CustomerProfileScreen from '../screens/customer/CustomerProfileScreen';
const BrowseStack = createNativeStackNavigator();
const BookingsStack = createNativeStackNavigator();
const ChatsStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function BrowseNavigator() {
  return (
    <BrowseStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <BrowseStack.Screen
        name="BrowseProviders"
        component={BrowseProvidersScreen}
        options={{ title: 'Find Providers' }}
      />
      <BrowseStack.Screen
        name="ProviderDetail"
        component={ProviderDetailScreen}
        options={{ title: 'Provider Details' }}
      />
      <BrowseStack.Screen
        name="Booking"
        component={BookingScreen}
        options={{ title: 'Book Service' }}
      />
      <BrowseStack.Screen
        name="ReviewScreen"
        component={ReviewScreen}
        options={{ title: 'Leave Review' }}
      />
      <BrowseStack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={({ route }: any) => ({ title: route.params?.otherUserName || 'Chat' })}
      />
    </BrowseStack.Navigator>
  );
}

function BookingsNavigator() {
  return (
    <BookingsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <BookingsStack.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{ title: 'My Bookings' }}
      />
      <BookingsStack.Screen
        name="ReviewScreen"
        component={ReviewScreen}
        options={{ title: 'Leave Review' }}
      />
    </BookingsStack.Navigator>
  );
}

function ChatsNavigator() {
  return (
    <ChatsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <ChatsStack.Screen
        name="ChatList"
        component={ChatListScreen}
        options={{ title: 'Messages' }}
      />
      <ChatsStack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={({ route }: any) => ({ title: route.params?.otherUserName || 'Chat' })}
      />
    </ChatsStack.Navigator>
  );
}

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <ProfileStack.Screen
        name="Profile"
        component={CustomerProfileScreen}
        options={{ title: 'My Profile' }}
      />
    </ProfileStack.Navigator>
  );
}

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Browse: '\u{1F50D}',
    Bookings: '\u{1F4CB}',
    Chats: '\u{1F4AC}',
    Profile: '\u{1F464}',
  };
  return (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>
      {icons[label] || '\u2022'}
    </Text>
  );
}

export default function CustomerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#757575',
      })}
    >
      <Tab.Screen name="Browse" component={BrowseNavigator} />
      <Tab.Screen name="Bookings" component={BookingsNavigator} />
      <Tab.Screen name="Chats" component={ChatsNavigator} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
    </Tab.Navigator>
  );
}

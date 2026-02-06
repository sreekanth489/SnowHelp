# SnowHelp

A cross-platform mobile app (iOS & Android) that connects people who need snow cleaning services with service providers in their community.

## Features

- **Customer Side**: Browse providers, view pricing & reviews, book services, chat with providers, leave ratings
- **Provider Side**: Manage profile & pricing, set availability, accept/decline bookings, chat with customers
- **Real-time Chat**: Firestore-powered messaging between customers and providers
- **Review System**: Star ratings and comments that update provider averages

## Tech Stack

- **Framework**: React Native (Expo) with TypeScript
- **Auth**: Firebase Authentication (email/password)
- **Database**: Cloud Firestore
- **Storage**: Firebase Storage (profile photos)
- **Navigation**: React Navigation (native stack + bottom tabs)

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- A Firebase project ([Firebase Console](https://console.firebase.google.com))

### Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/sreekanth489/SnowHelp.git
   cd SnowHelp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Firebase — open `firebaseConfig.ts` and replace the placeholder values with your Firebase project config:
   ```typescript
   const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_PROJECT.firebaseapp.com',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_PROJECT.appspot.com',
     messagingSenderId: 'YOUR_SENDER_ID',
     appId: 'YOUR_APP_ID',
   };
   ```

4. Start the development server:
   ```bash
   npx expo start
   ```

5. Scan the QR code with Expo Go (iOS/Android) or press `i`/`a` to open in a simulator.

## Project Structure

```
SnowHelp/
├── App.tsx                  # Root component with auth context
├── firebaseConfig.ts        # Firebase initialization
└── src/
    ├── types/               # TypeScript interfaces
    ├── services/            # Firebase CRUD operations
    │   ├── authService.ts
    │   ├── providerService.ts
    │   ├── bookingService.ts
    │   ├── reviewService.ts
    │   └── chatService.ts
    ├── hooks/               # React hooks for state management
    ├── components/          # Reusable UI components
    ├── navigation/          # React Navigation setup
    │   ├── AppNavigator.tsx      # Auth vs main routing
    │   ├── CustomerNavigator.tsx # Customer tab navigator
    │   └── ProviderNavigator.tsx # Provider tab navigator
    └── screens/
        ├── auth/            # Login, SignUp, RoleSelect
        ├── customer/        # Browse, Book, Bookings, Chat, Review, Profile
        └── provider/        # Dashboard, Requests, Chat, Profile, EditProfile
```

## App Flow

1. **Sign up** with email/password, then choose **Customer** or **Provider** role
2. **Customers** browse providers by service area, view details/pricing, book services, and chat
3. **Providers** set up their profile with pricing and availability, then accept/decline booking requests
4. After a completed booking, customers can leave a **star rating and review**
5. Both sides can **message each other** in real time

## Firestore Collections

| Collection | Purpose |
|------------|---------|
| `users` | User profiles with role (customer/provider) |
| `providers` | Provider details: pricing, availability, ratings |
| `bookings` | Service bookings with status lifecycle |
| `reviews` | Customer reviews linked to bookings |
| `chats` | Chat metadata + `messages` subcollection |

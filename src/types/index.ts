export type UserRole = 'customer' | 'provider';

export type ServiceType = 'driveway' | 'sidewalk' | 'fullProperty';

export type BookingStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  phone: string;
  address: string;
  createdAt: Date;
}

export interface Pricing {
  driveway: number;
  sidewalk: number;
  fullProperty: number;
}

export interface Availability {
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
}

export interface Provider {
  uid: string;
  displayName: string;
  photoURL: string;
  bio: string;
  phone: string;
  pricing: Pricing;
  serviceArea: string;
  availability: Availability;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  isActive: boolean;
}

export interface Booking {
  id: string;
  customerId: string;
  providerId: string;
  serviceType: ServiceType;
  address: string;
  scheduledDate: Date;
  status: BookingStatus;
  price: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  providerName?: string;
  customerName?: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  rating: number;
  comment: string;
  createdAt: Date;
  customerName?: string;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageAt: Date;
  otherUserName?: string;
  otherUserPhoto?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date;
}

export type AppScreen = 'landing' | 'booking' | 'admin';

export type AdminTab = 'overview' | 'orders' | 'customers' | 'settings';

export type ServiceCategory = 'plumbing' | 'electrical' | 'ac' | 'painting' | 'general';

export type OrderStatus = 'pending' | 'accepted' | 'completed' | 'rejected';

export type TimeSlotId = 'morning' | 'noon' | 'afternoon' | 'evening';

export type Governorate = 'cairo' | 'giza' | 'other';

export interface MaintenanceOrder {
  id: string;
  customerName: string;
  customerInitials: string;
  customerTag: string;
  phone: string;
  email: string;
  district: string;
  city: string;
  governorate: Governorate;
  fullAddress: string;
  serviceCategory: ServiceCategory;
  serviceShortLabel: string;
  serviceDetailedTitle: string;
  problemDescription: string;
  requestedDate: string; // YYYY-MM-DD
  requestedDateFormatted: string;
  timeSlot: TimeSlotId;
  timeSlotLabel: string;
  appointmentFullLabel: string;
  status: OrderStatus;
  isUrgent: boolean;
  adminNotes: string;
  createdAt: string;
}

export interface ServiceOffering {
  id: ServiceCategory;
  title: string;
  selectLabel: string;
  startingPrice: number;
  description: string;
  benefitText: string;
  wide?: boolean;
}

export interface AdminProfile {
  name: string;
  role: string;
  email: string;
  scope: string;
  avatarUrl: string;
}

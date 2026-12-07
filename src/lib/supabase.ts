import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { MaintenanceOrder } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured =
  isValidHttpUrl(supabaseUrl) && supabaseAnonKey.length > 0;

/**
 * Lazily guarded Supabase client so placeholder env values (before the real
 * project URL is set in .env.local) never crash the app on startup.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface BookingInsertPayload {
  order_ref: string;
  customer_name: string;
  phone: string;
  email: string | null;
  service_category: MaintenanceOrder['serviceCategory'];
  service_title: string;
  problem_description: string;
  address: string;
  district: string;
  city: string;
  governorate: MaintenanceOrder['governorate'];
  requested_date: string;
  time_slot: MaintenanceOrder['timeSlot'];
  time_slot_label: string;
  status: MaintenanceOrder['status'];
  is_urgent: boolean;
  created_at: string;
}

/**
 * Inserts a new customer maintenance booking into the Supabase `bookings` table.
 */
export async function saveBookingToSupabase(order: MaintenanceOrder): Promise<void> {
  if (!supabase) {
    throw new Error(
      'يرجى ضبط رابط مشروع Supabase الصحيح (VITE_SUPABASE_URL) في ملف .env.local قبل إرسال الطلب.'
    );
  }

  const payload: BookingInsertPayload = {
    order_ref: order.id,
    customer_name: order.customerName,
    phone: order.phone,
    email: order.email === 'غير مسجل' ? null : order.email,
    service_category: order.serviceCategory,
    service_title: order.serviceDetailedTitle,
    problem_description: order.problemDescription,
    address: order.fullAddress,
    district: order.district,
    city: order.city,
    governorate: order.governorate,
    requested_date: order.requestedDate,
    time_slot: order.timeSlot,
    time_slot_label: order.timeSlotLabel,
    status: order.status,
    is_urgent: order.isUrgent,
    created_at: order.createdAt,
  };

  const { error } = await supabase.from('bookings').insert(payload);

  if (error) {
    throw new Error(error.message || 'تعذر حفظ الطلب في قاعدة البيانات.');
  }
}

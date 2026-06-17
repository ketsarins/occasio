import { Timestamp } from '@angular/fire/firestore';

export const OCCASION_TYPES = [
  'Kids Birthday',
  'Teen Birthday',
  'Adult Birthday',
  'Anniversary',
  'Graduation',
  'Baby Shower',
  'Other',
] as const;

export type OccasionType = (typeof OCCASION_TYPES)[number];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Completed'] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/**
 * A single celebration booking.
 * `id` is undefined for a booking that hasn't been written to Firestore yet.
 */
export interface Booking {
  id?: string;
  celebrantName: string;
  occasionType: OccasionType;
  eventDate: string; // ISO date string, e.g. "2026-08-14"
  eventTime: string; // 24h time string, e.g. "15:30"
  venue: string;
  guestCount: number;
  theme?: string;
  budget?: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: BookingStatus;
  notes?: string;
  createdAt?: Timestamp;
}

/** Shape used by the form dialog; Firestore-managed fields are excluded. */
export type BookingFormValue = Omit<Booking, 'id' | 'createdAt'>;

export interface BookingFilters {
  search: string;
  occasionType: OccasionType | 'All';
  status: BookingStatus | 'All';
}

export const DEFAULT_FILTERS: BookingFilters = {
  search: '',
  occasionType: 'All',
  status: 'All',
};

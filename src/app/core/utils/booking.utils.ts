import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  Booking,
  BookingFilters,
  BookingStatus,
  OccasionType,
  OCCASION_TYPES,
  BOOKING_STATUSES,
} from '../models/booking.model';

export function filterBookings(bookings: Booking[], filters: BookingFilters): Booking[] {
  const search = filters.search.trim().toLowerCase();

  return bookings.filter((booking) => {
    const matchesSearch =
      !search ||
      booking.celebrantName.toLowerCase().includes(search) ||
      booking.contactName.toLowerCase().includes(search) ||
      booking.venue.toLowerCase().includes(search);

    const matchesOccasion = filters.occasionType === 'All' || booking.occasionType === filters.occasionType;
    const matchesStatus = filters.status === 'All' || booking.status === filters.status;

    return matchesSearch && matchesOccasion && matchesStatus;
  });
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function isUpcoming(booking: Booking, fromDate: Date = new Date()): boolean {
  const eventDate = new Date(`${booking.eventDate}T${booking.eventTime || '00:00'}`);
  return eventDate.getTime() >= startOfDay(fromDate).getTime();
}

export function sortByEventDateAsc(bookings: Booking[]): Booking[] {
  return [...bookings].sort((a, b) => {
    const aTime = new Date(`${a.eventDate}T${a.eventTime || '00:00'}`).getTime();
    const bTime = new Date(`${b.eventDate}T${b.eventTime || '00:00'}`).getTime();
    return aTime - bTime;
  });
}

/** Reactive Forms validator: rejects dates strictly before today. Leaves
 * empty-value handling to `Validators.required` so the two compose cleanly. */
export const futureDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) {
    return null;
  }
  const selected = startOfDay(new Date(control.value));
  const today = startOfDay(new Date());
  return selected.getTime() < today.getTime() ? { pastDate: true } : null;
};

/** Accepts common phone formats: optional leading +, digits, spaces, dashes, parentheses. */
export const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/;

export const phonePatternValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) {
    return null;
  }
  return PHONE_PATTERN.test(control.value) ? null : { invalidPhone: true };
};

export interface DashboardStats {
  total: number;
  upcoming: number;
  byStatus: Record<BookingStatus, number>;
  byOccasionType: Record<OccasionType, number>;
}

export function computeDashboardStats(bookings: Booking[]): DashboardStats {
  const byStatus = BOOKING_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {} as Record<BookingStatus, number>);

  const byOccasionType = OCCASION_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {} as Record<OccasionType, number>);

  let upcoming = 0;

  for (const booking of bookings) {
    byStatus[booking.status]++;
    byOccasionType[booking.occasionType]++;
    if (isUpcoming(booking) && booking.status !== 'Cancelled') {
      upcoming++;
    }
  }

  return { total: bookings.length, upcoming, byStatus, byOccasionType };
}

import { Booking } from '../models/booking.model';
import {
  computeDashboardStats,
  filterBookings,
  futureDateValidator,
  isUpcoming,
  phonePatternValidator,
  sortByEventDateAsc,
} from './booking.utils';

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    celebrantName: 'Mia',
    occasionType: 'Kids Birthday',
    eventDate: '2099-01-01',
    eventTime: '14:00',
    venue: 'Sunshine Hall',
    guestCount: 10,
    contactName: 'Jordan Lee',
    contactEmail: 'jordan@example.com',
    contactPhone: '+49 30 1234567',
    status: 'Pending',
    ...overrides,
  };
}

describe('filterBookings', () => {
  const bookings: Booking[] = [
    makeBooking({ celebrantName: 'Mia', occasionType: 'Kids Birthday', status: 'Pending' }),
    makeBooking({ celebrantName: 'Leo', occasionType: 'Teen Birthday', status: 'Confirmed' }),
    makeBooking({
      celebrantName: 'Ava',
      occasionType: 'Anniversary',
      status: 'Cancelled',
      venue: 'Riverside Garden',
    }),
  ];

  it('returns all bookings when filters are empty/default', () => {
    const result = filterBookings(bookings, { search: '', occasionType: 'All', status: 'All' });
    expect(result.length).toBe(3);
  });

  it('filters by case-insensitive search across name and venue', () => {
    const result = filterBookings(bookings, { search: 'riverside', occasionType: 'All', status: 'All' });
    expect(result.map((b) => b.celebrantName)).toEqual(['Ava']);
  });

  it('filters by occasion type', () => {
    const result = filterBookings(bookings, { search: '', occasionType: 'Teen Birthday', status: 'All' });
    expect(result.map((b) => b.celebrantName)).toEqual(['Leo']);
  });

  it('combines search, occasion type, and status filters', () => {
    const result = filterBookings(bookings, { search: 'mia', occasionType: 'Kids Birthday', status: 'Pending' });
    expect(result.length).toBe(1);

    const result2 = filterBookings(bookings, { search: 'mia', occasionType: 'Kids Birthday', status: 'Confirmed' });
    expect(result2.length).toBe(0);
  });
});

describe('isUpcoming', () => {
  it('treats a future date as upcoming', () => {
    const booking = makeBooking({ eventDate: '2099-06-01', eventTime: '10:00' });
    expect(isUpcoming(booking, new Date('2026-01-01'))).toBe(true);
  });

  it('treats a past date as not upcoming', () => {
    const booking = makeBooking({ eventDate: '2020-06-01', eventTime: '10:00' });
    expect(isUpcoming(booking, new Date('2026-01-01'))).toBe(false);
  });
});

describe('sortByEventDateAsc', () => {
  it('orders bookings chronologically without mutating the input', () => {
    const bookings: Booking[] = [
      makeBooking({ celebrantName: 'Later', eventDate: '2099-12-01' }),
      makeBooking({ celebrantName: 'Sooner', eventDate: '2099-01-01' }),
    ];
    const original = [...bookings];
    const sorted = sortByEventDateAsc(bookings);

    expect(sorted.map((b) => b.celebrantName)).toEqual(['Sooner', 'Later']);
    expect(bookings).toEqual(original);
  });
});

describe('futureDateValidator', () => {
  it('passes for a future date', () => {
    expect(futureDateValidator({ value: '2099-01-01' } as any)).toBeNull();
  });

  it('fails for a past date', () => {
    expect(futureDateValidator({ value: '2000-01-01' } as any)).toEqual({ pastDate: true });
  });

  it('is permissive when empty, leaving "required" to own that case', () => {
    expect(futureDateValidator({ value: '' } as any)).toBeNull();
  });
});

describe('phonePatternValidator', () => {
  it('accepts common phone formats', () => {
    expect(phonePatternValidator({ value: '+49 30 1234567' } as any)).toBeNull();
    expect(phonePatternValidator({ value: '(030) 123-4567' } as any)).toBeNull();
  });

  it('rejects letters and too-short input', () => {
    expect(phonePatternValidator({ value: 'call me' } as any)).toEqual({ invalidPhone: true });
    expect(phonePatternValidator({ value: '123' } as any)).toEqual({ invalidPhone: true });
  });
});

describe('computeDashboardStats', () => {
  it('tallies totals, status counts, and occasion counts', () => {
    const bookings: Booking[] = [
      makeBooking({ status: 'Pending', occasionType: 'Kids Birthday', eventDate: '2099-01-01' }),
      makeBooking({ status: 'Confirmed', occasionType: 'Kids Birthday', eventDate: '2099-02-01' }),
      makeBooking({ status: 'Cancelled', occasionType: 'Anniversary', eventDate: '2099-03-01' }),
    ];

    const stats = computeDashboardStats(bookings);

    expect(stats.total).toBe(3);
    expect(stats.byStatus.Pending).toBe(1);
    expect(stats.byStatus.Confirmed).toBe(1);
    expect(stats.byStatus.Cancelled).toBe(1);
    expect(stats.byOccasionType['Kids Birthday']).toBe(2);
    // Cancelled bookings don't count toward "upcoming"
    expect(stats.upcoming).toBe(2);
  });
});

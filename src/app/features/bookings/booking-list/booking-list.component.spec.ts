import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { BookingListComponent } from './booking-list.component';
import { BookingService } from '../../../core/services/booking.service';
import { Booking } from '../../../core/models/booking.model';

describe('BookingListComponent', () => {
  let fixture: ComponentFixture<BookingListComponent>;
  let component: BookingListComponent;

  const sampleBookings: Booking[] = [
    {
      id: '1',
      celebrantName: 'Mia',
      occasionType: 'Kids Birthday',
      eventDate: '2099-01-01',
      eventTime: '14:00',
      venue: 'Sunshine Hall',
      guestCount: 12,
      contactName: 'Jordan Lee',
      contactEmail: 'jordan@example.com',
      contactPhone: '+49 30 1234567',
      status: 'Pending',
    },
    {
      id: '2',
      celebrantName: 'Leo',
      occasionType: 'Teen Birthday',
      eventDate: '2099-02-01',
      eventTime: '18:00',
      venue: 'Riverside Garden',
      guestCount: 25,
      contactName: 'Sam Lee',
      contactEmail: 'sam@example.com',
      contactPhone: '+49 30 7654321',
      status: 'Confirmed',
    },
  ];

  beforeEach(async () => {
    const bookingServiceSpy = jasmine.createSpyObj<BookingService>('BookingService', [
      'getBookings',
      'addBooking',
      'updateBooking',
      'deleteBooking',
    ]);
    bookingServiceSpy.getBookings.and.returnValue(of(sampleBookings));

    await TestBed.configureTestingModule({
      imports: [BookingListComponent],
      providers: [provideAnimationsAsync(), { provide: BookingService, useValue: bookingServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates the component and loads bookings into state', () => {
    expect(component).toBeTruthy();
    expect(component.bookings().length).toBe(2);
    expect(component.loading()).toBe(false);
  });

  it('filters bookings by search term', () => {
    component.searchTerm.set('leo');
    fixture.detectChanges();
    expect(component.filteredBookings().map((b) => b.celebrantName)).toEqual(['Leo']);
  });

  it('filters bookings by status', () => {
    component.statusFilter.set('Confirmed');
    fixture.detectChanges();
    expect(component.filteredBookings().length).toBe(1);
    expect(component.filteredBookings()[0].celebrantName).toBe('Leo');
  });

  it('builds the expected status class', () => {
    expect(component.statusClass('Confirmed')).toBe('occ-status occ-status--confirmed');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { DashboardComponent } from './dashboard.component';
import { BookingService } from '../../core/services/booking.service';
import { Booking } from '../../core/models/booking.model';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;

  const bookings: Booking[] = [
    {
      id: '1',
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
    },
    {
      id: '2',
      celebrantName: 'Leo',
      occasionType: 'Kids Birthday',
      eventDate: '2099-02-01',
      eventTime: '18:00',
      venue: 'Riverside Garden',
      guestCount: 25,
      contactName: 'Sam Lee',
      contactEmail: 'sam@example.com',
      contactPhone: '+49 30 7654321',
      status: 'Confirmed',
    },
    {
      id: '3',
      celebrantName: 'Ava',
      occasionType: 'Anniversary',
      eventDate: '2020-01-01',
      eventTime: '12:00',
      venue: 'Old Town Hall',
      guestCount: 40,
      contactName: 'Robin Vogel',
      contactEmail: 'robin@example.com',
      contactPhone: '+49 30 1112223',
      status: 'Completed',
    },
  ];

  beforeEach(async () => {
    const bookingServiceSpy = jasmine.createSpyObj<BookingService>('BookingService', ['getBookings']);
    bookingServiceSpy.getBookings.and.returnValue(of(bookings));

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideAnimationsAsync(), { provide: BookingService, useValue: bookingServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates and stops loading once bookings arrive', () => {
    expect(component).toBeTruthy();
    expect(component.loading()).toBe(false);
  });

  it('computes totals and per-occasion counts', () => {
    expect(component.stats().total).toBe(3);
    expect(component.stats().byOccasionType['Kids Birthday']).toBe(2);
  });

  it('lists only upcoming, non-cancelled bookings, soonest first', () => {
    const names = component.upcomingBookings().map((b) => b.celebrantName);
    expect(names).toEqual(['Mia', 'Leo']);
  });

  it('builds chart data aligned with the occasion type list', () => {
    const data = component.occasionChartData();
    expect(data.labels?.length).toBe(7);
    expect(data.datasets[0].data).toContain(2);
  });
});

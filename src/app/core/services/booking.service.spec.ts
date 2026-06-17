import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { BookingService } from './booking.service';

describe('BookingService', () => {
  let service: BookingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BookingService,
        // The constructor only calls `inject(Firestore)` — it never touches
        // the live SDK until a method runs — so a plain stub is enough to
        // prove the service wires up through Angular's DI correctly.
        // Full read/write behaviour against a real database is exercised
        // manually (or via the Firebase Local Emulator Suite), not here.
        { provide: Firestore, useValue: {} },
      ],
    });

    service = TestBed.inject(BookingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('exposes the expected CRUD methods', () => {
    expect(typeof service.getBookings).toBe('function');
    expect(typeof service.addBooking).toBe('function');
    expect(typeof service.updateBooking).toBe('function');
    expect(typeof service.deleteBooking).toBe('function');
  });
});

import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Booking, BookingFormValue } from '../models/booking.model';

const COLLECTION_NAME = 'bookings';

/**
 * All Firestore access for bookings goes through this service so components
 * never import `@angular/fire` directly. Collection/document references are
 * built fresh inside each method (rather than cached on the instance) so the
 * constructor stays free of live SDK calls — that's what keeps this class
 * trivial to unit test with a stubbed `Firestore` token.
 */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly firestore = inject(Firestore);

  // Remove `undefined` fields because Firestore rejects them.
  private sanitize<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        out[k] = v;
      }
    }
    return out;
  }

  /** Live stream of all bookings, soonest event first. */
  getBookings(): Observable<Booking[]> {
    const bookingsCollection = collection(this.firestore, COLLECTION_NAME);
    const bookingsQuery = query(bookingsCollection, orderBy('eventDate', 'asc'));
    return collectionData(bookingsQuery, { idField: 'id' }) as Observable<Booking[]>;
  }

  addBooking(booking: BookingFormValue): Promise<void> {
    const bookingsCollection = collection(this.firestore, COLLECTION_NAME);
    const data = this.sanitize({ ...booking, createdAt: serverTimestamp() });
    return addDoc(bookingsCollection, data as any).then(() => undefined);
  }

  updateBooking(id: string, booking: Partial<BookingFormValue>): Promise<void> {
    const bookingDoc = doc(this.firestore, `${COLLECTION_NAME}/${id}`);
    const data = this.sanitize({ ...booking } as Record<string, unknown>);
    return updateDoc(bookingDoc, data as any);
  }

  deleteBooking(id: string): Promise<void> {
    const bookingDoc = doc(this.firestore, `${COLLECTION_NAME}/${id}`);
    return deleteDoc(bookingDoc);
  }
}

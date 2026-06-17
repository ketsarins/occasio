import { AfterViewInit, Component, DestroyRef, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { BookingService } from '../../../core/services/booking.service';
import {
  BOOKING_STATUSES,
  Booking,
  BookingFormValue,
  BookingStatus,
  OCCASION_TYPES,
  OccasionType,
} from '../../../core/models/booking.model';
import { filterBookings } from '../../../core/utils/booking.utils';
import { BookingFormDialogComponent } from '../booking-form-dialog/booking-form-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-booking-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './booking-list.component.html',
  styleUrl: './booking-list.component.scss',
})
export class BookingListComponent implements AfterViewInit {
  private readonly bookingService = inject(BookingService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly occasionTypes = OCCASION_TYPES;
  readonly bookingStatuses = BOOKING_STATUSES;
  readonly displayedColumns = [
    'celebrantName',
    'occasionType',
    'eventDate',
    'eventTime',
    'venue',
    'guestCount',
    'status',
    'actions',
  ];

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly searchTerm = signal('');
  readonly occasionFilter = signal<OccasionType | 'All'>('All');
  readonly statusFilter = signal<BookingStatus | 'All'>('All');

  readonly filteredBookings = computed(() =>
    filterBookings(this.bookings(), {
      search: this.searchTerm(),
      occasionType: this.occasionFilter(),
      status: this.statusFilter(),
    })
  );

  readonly dataSource = new MatTableDataSource<Booking>([]);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor() {
    this.bookingService
      .getBookings()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.bookings.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          console.error(err);
          this.snackBar.open(
            'Could not load bookings. Double-check the Firebase config in environment.ts.',
            'Dismiss',
            { duration: 7000 }
          );
        },
      });

    // Keep the Material table's data source in sync with the signal-driven
    // filtered list. Sort/paginator are attached once in ngAfterViewInit and
    // keep working against `dataSource` as its `.data` array is swapped out.
    effect(() => {
      this.dataSource.data = this.filteredBookings();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  statusClass(status: BookingStatus): string {
    return `occ-status occ-status--${status.toLowerCase()}`;
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(BookingFormDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: { mode: 'create' as const },
    });

    dialogRef.afterClosed().subscribe((result?: BookingFormValue) => {
      if (!result) {
        return;
      }
      this.bookingService
        .addBooking(result)
        .then(() => this.snackBar.open('Booking created.', 'Dismiss', { duration: 3000 }))
        .catch((err) => this.handleError(err));
    });
  }

  openEditDialog(booking: Booking): void {
    const dialogRef = this.dialog.open(BookingFormDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: { mode: 'edit' as const, booking },
    });

    dialogRef.afterClosed().subscribe((result?: BookingFormValue) => {
      if (!result || !booking.id) {
        return;
      }
      this.bookingService
        .updateBooking(booking.id, result)
        .then(() => this.snackBar.open('Booking updated.', 'Dismiss', { duration: 3000 }))
        .catch((err) => this.handleError(err));
    });
  }

  confirmDelete(booking: Booking): void {
    const data: ConfirmDialogData = {
      title: 'Delete booking?',
      message: `This will permanently remove ${booking.celebrantName}'s ${booking.occasionType.toLowerCase()} booking.`,
      confirmText: 'Delete',
      destructive: true,
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { width: '420px', data });

    dialogRef.afterClosed().subscribe((confirmed?: boolean) => {
      if (!confirmed || !booking.id) {
        return;
      }
      this.bookingService
        .deleteBooking(booking.id)
        .then(() => this.snackBar.open('Booking deleted.', 'Dismiss', { duration: 3000 }))
        .catch((err) => this.handleError(err));
    });
  }

  private handleError(err: unknown): void {
    console.error(err);
    this.snackBar.open('Something went wrong. Please try again.', 'Dismiss', { duration: 5000 });
  }
}

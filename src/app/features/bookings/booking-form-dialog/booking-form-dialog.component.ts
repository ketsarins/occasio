import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { BOOKING_STATUSES, Booking, BookingFormValue, OCCASION_TYPES } from '../../../core/models/booking.model';
import { futureDateValidator, phonePatternValidator } from '../../../core/utils/booking.utils';

export interface BookingFormDialogData {
  mode: 'create' | 'edit';
  booking?: Booking;
}

@Component({
  selector: 'app-booking-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './booking-form-dialog.component.html',
  styleUrl: './booking-form-dialog.component.scss',
})
export class BookingFormDialogComponent {
  private readonly fb = inject(FormBuilder);

  readonly dialogRef = inject(MatDialogRef<BookingFormDialogComponent>);
  readonly data: BookingFormDialogData = inject(MAT_DIALOG_DATA);

  readonly occasionTypes = OCCASION_TYPES;
  readonly bookingStatuses = BOOKING_STATUSES;
  readonly isEditMode = this.data.mode === 'edit';

  // Future-date validation only makes sense when *creating* a booking — an
  // existing booking for a past event should still be editable (e.g. to
  // mark it "Completed") without the date field blocking the save.
  readonly form = this.fb.nonNullable.group({
    celebrantName: ['', Validators.required],
    occasionType: [this.data.booking?.occasionType ?? OCCASION_TYPES[0], Validators.required],
    eventDate: [
      this.data.booking?.eventDate ?? '',
      this.isEditMode ? [Validators.required] : [Validators.required, futureDateValidator],
    ],
    eventTime: [this.data.booking?.eventTime ?? '', Validators.required],
    venue: ['', Validators.required],
    guestCount: [1, [Validators.required, Validators.min(1)]],
    theme: [''],
    budget: [null as number | null, [Validators.min(0)]],
    contactName: ['', Validators.required],
    contactEmail: ['', [Validators.required, Validators.email]],
    contactPhone: ['', [Validators.required, phonePatternValidator]],
    status: [this.data.booking?.status ?? 'Pending', Validators.required],
    notes: [''],
  });

  constructor() {
    if (this.data.booking) {
      this.form.patchValue(this.data.booking);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const result: BookingFormValue = {
      ...value,
      theme: value.theme || undefined,
      budget: value.budget ?? undefined,
      notes: value.notes || undefined,
    };
    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}

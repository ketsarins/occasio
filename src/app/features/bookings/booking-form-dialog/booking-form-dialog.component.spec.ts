import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { BookingFormDialogComponent, BookingFormDialogData } from './booking-form-dialog.component';

describe('BookingFormDialogComponent', () => {
  let fixture: ComponentFixture<BookingFormDialogComponent>;
  let component: BookingFormDialogComponent;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<BookingFormDialogComponent>>;

  async function setup(data: BookingFormDialogData): Promise<void> {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [BookingFormDialogComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingFormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('starts invalid in create mode with required fields empty', async () => {
    await setup({ mode: 'create' });
    expect(component.form.valid).toBe(false);
  });

  it('does not close the dialog when submitted while invalid', async () => {
    await setup({ mode: 'create' });
    component.submit();
    expect(dialogRefSpy.close).not.toHaveBeenCalled();
  });

  it('closes with the form value once all required fields are valid', async () => {
    await setup({ mode: 'create' });

    component.form.setValue({
      celebrantName: 'Mia',
      occasionType: 'Kids Birthday',
      eventDate: '2099-01-01',
      eventTime: '14:00',
      venue: 'Sunshine Hall',
      guestCount: 10,
      theme: '',
      budget: null,
      contactName: 'Jordan Lee',
      contactEmail: 'jordan@example.com',
      contactPhone: '+49 30 1234567',
      status: 'Pending',
      notes: '',
    });

    component.submit();

    expect(dialogRefSpy.close).toHaveBeenCalled();
    const closedWith = dialogRefSpy.close.calls.mostRecent().args[0];
    expect(closedWith.celebrantName).toBe('Mia');
    expect(closedWith.theme).toBeUndefined();
  });

  it('rejects an invalid phone number', async () => {
    await setup({ mode: 'create' });
    component.form.controls.contactPhone.setValue('call me maybe');
    expect(component.form.controls.contactPhone.hasError('invalidPhone')).toBe(true);
  });

  it('pre-fills the form when editing an existing booking, allowing a past date', async () => {
    await setup({
      mode: 'edit',
      booking: {
        id: 'abc',
        celebrantName: 'Leo',
        occasionType: 'Teen Birthday',
        eventDate: '2020-01-01',
        eventTime: '18:00',
        venue: 'Riverside Garden',
        guestCount: 25,
        contactName: 'Sam Lee',
        contactEmail: 'sam@example.com',
        contactPhone: '+49 30 7654321',
        status: 'Confirmed',
      },
    });

    expect(component.form.controls.celebrantName.value).toBe('Leo');
    expect(component.isEditMode).toBe(true);
    // futureDateValidator is intentionally skipped in edit mode.
    expect(component.form.controls.eventDate.hasError('pastDate')).toBe(false);
  });
});

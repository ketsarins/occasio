import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'bookings', pathMatch: 'full' },
  {
    path: 'bookings',
    loadComponent: () =>
      import('./features/bookings/booking-list/booking-list.component').then(
        (m) => m.BookingListComponent
      ),
    title: 'Bookings · Occasio',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Dashboard · Occasio',
  },
  { path: '**', redirectTo: 'bookings' },
];

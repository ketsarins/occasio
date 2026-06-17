import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

import { BookingService } from '../../core/services/booking.service';
import { BOOKING_STATUSES, Booking, OCCASION_TYPES } from '../../core/models/booking.model';
import { computeDashboardStats, isUpcoming, sortByEventDateAsc } from '../../core/utils/booking.utils';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly bookingService = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);

  readonly stats = computed(() => computeDashboardStats(this.bookings()));

  readonly upcomingBookings = computed(() =>
    sortByEventDateAsc(this.bookings().filter((b) => isUpcoming(b) && b.status !== 'Cancelled')).slice(0, 5)
  );

  readonly occasionChartData = computed<ChartData<'bar'>>(() => ({
    labels: [...OCCASION_TYPES],
    datasets: [
      {
        label: 'Bookings',
        data: OCCASION_TYPES.map((type) => this.stats().byOccasionType[type]),
        backgroundColor: '#e8604c',
        borderRadius: 6,
      },
    ],
  }));

  readonly occasionChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  readonly statusChartData = computed<ChartData<'doughnut'>>(() => ({
    labels: [...BOOKING_STATUSES],
    datasets: [
      {
        data: BOOKING_STATUSES.map((status) => this.stats().byStatus[status]),
        backgroundColor: ['#d4a857', '#4c9a75', '#d1473a', '#5c6470'],
      },
    ],
  }));

  readonly statusChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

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
          console.error(err);
          this.loading.set(false);
        },
      });
  }
}

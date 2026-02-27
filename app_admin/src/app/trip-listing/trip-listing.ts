import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TripDataService, Trip } from '../services/trip-data';
import { TripCard } from '../trip-card/trip-card';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, RouterLink, TripCard],
  templateUrl: './trip-listing.html',
  styleUrls: ['./trip-listing.css']
})
export class TripListing implements OnInit {
  trips: Trip[] = [];
  loading = true;
  errorMsg = '';

  constructor(
    private tripData: TripDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('TripListing ngOnInit fired');
    this.loadTrips();
  }

  loadTrips(): void {
    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges(); // ensure "Loading..." shows immediately

    this.tripData.getTrips().subscribe({
      next: (data) => {
        console.log('getTrips success', data);
        this.trips = Array.isArray(data) ? data : [];
        this.loading = false;

        // Force UI refresh (fixes the "stuck on Loading..." symptom)
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('GET /api/trips failed', err);
        this.errorMsg = 'Failed to load trips.';
        this.loading = false;

        // Force UI refresh on error too
        this.cdr.detectChanges();
      }
    });
  }

  deleteTrip(code: string): void {
    if (!code) return;

    const ok = confirm(`Delete trip ${code}?`);
    if (!ok) return;

    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    this.tripData.deleteTrip(code).subscribe({
      next: () => {
        // remember: loadTrips() will set loading=false and refresh UI
        this.loadTrips();
      },
      error: (err) => {
        console.error('DELETE /api/trips failed', err);
        this.errorMsg = 'Failed to delete trip.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }
}

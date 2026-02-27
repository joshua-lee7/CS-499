import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { TripDataService, Trip } from '../services/trip-data';

@Component({
  selector: 'app-trip-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trip-edit.html',
  styleUrls: ['./trip-edit.css']
})
export class TripEdit implements OnInit {
  tripCode = '';
  trip: Trip | null = null;

  loading = true;
  saving = false;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tripData: TripDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // IMPORTANT: must match your app.routes.ts param name
    // Your backend route uses :tripCode, so this should be 'tripCode'
    this.tripCode = this.route.snapshot.paramMap.get('code') ?? '';

    if (!this.tripCode) {
      this.errorMsg = 'Missing trip code in route.';
      this.loading = false;
      return;
    }

    this.loadTrip(this.tripCode);
  }

  private loadTrip(code: string): void {
    this.loading = true;
    this.errorMsg = '';

    this.tripData.getTrip(code).subscribe({
      next: (data) => {
        this.trip = data ?? null;

        // Your workaround: delay + force change detection
        setTimeout(() => {
          this.loading = false;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        console.error('GET /api/trips/:tripCode failed', err);
        this.errorMsg = 'Failed to load trip.';
        setTimeout(() => {
          this.loading = false;
          this.cdr.detectChanges();
        }, 2000);
      }
    });
  }

  save(): void {
    if (!this.trip) return;

    this.saving = true;
    this.errorMsg = '';

    // If your API expects /api/trips/:tripCode, we use this.tripCode
    this.tripData.updateTrip(this.tripCode, this.trip).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/trips']);
      },
      error: (err) => {
        console.error('PUT /api/trips/:tripCode failed', err);
        this.errorMsg = 'Failed to save trip.';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/trips']);
  }
}

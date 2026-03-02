import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { TripDataService, Trip } from '../services/trip-data';
import { TripCard } from '../trip-card/trip-card';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripCard],
  templateUrl: './trip-listing.html',
  styleUrls: ['./trip-listing.css']
})
export class TripListing implements OnInit {
  trips: Trip[] = [];
  allTrips: Trip[] = [];
  tripIndex = new Map<string, Trip>();
  resorts: string[] = [];

  searchText = '';
  selectedResort = '';
  maxPriceText = '';
  sortBy: 'startAsc' | 'startDesc' | 'priceAsc' | 'priceDesc' | 'nameAsc' | 'nameDesc' = 'startAsc';

  loading = true;
  errorMsg = '';

  constructor(
    private tripData: TripDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTrips();
  }

  loadTrips(): void {
    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges(); // ensure "Loading..." shows immediately

    this.tripData.getTrips().subscribe({
      next: (data) => {
        const incoming = Array.isArray(data) ? data : [];
        this.allTrips = incoming;
        this.tripIndex = this.buildTripIndex(incoming);
        this.resorts = this.buildResortList(incoming);
        this.applyViewPipeline();
        this.loading = false;

        // Force UI refresh after async pipeline update.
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
    if (!code || !this.tripIndex.has(code)) return;

    const ok = confirm(`Delete trip ${code}?`);
    if (!ok) return;

    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    this.tripData.deleteTrip(code).subscribe({
      next: () => {
        // keep data source/index in sync after delete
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

  onCriteriaChanged(): void {
    this.applyViewPipeline();
    this.cdr.detectChanges();
  }

  private applyViewPipeline(): void {
    const maxPrice = this.parsePrice(this.maxPriceText);
    const query = this.searchText.trim().toLowerCase();

    let result = this.allTrips.filter((trip) => {
      if (this.selectedResort && trip.resort !== this.selectedResort) return false;

      if (Number.isFinite(maxPrice)) {
        const tripPrice = this.parsePrice(trip.perPerson);
        if (!Number.isFinite(tripPrice) || tripPrice > maxPrice) return false;
      }

      if (query.length > 0) {
        const haystack = this.searchBlob(trip);
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    result = result.sort((a, b) => this.compareTrips(a, b));
    this.trips = result;
  }

  private buildTripIndex(trips: Trip[]): Map<string, Trip> {
    const index = new Map<string, Trip>();
    for (const trip of trips) {
      if (trip.code) {
        index.set(trip.code, trip);
      }
    }
    return index;
  }

  private buildResortList(trips: Trip[]): string[] {
    const set = new Set<string>();
    for (const trip of trips) {
      if (trip.resort && trip.resort.trim()) {
        set.add(trip.resort.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  private searchBlob(trip: Trip): string {
    return `${trip.code} ${trip.name} ${trip.description} ${trip.resort}`.toLowerCase();
  }

  private parsePrice(value: string): number {
    if (!value) return Number.NaN;
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  private parseStart(value: string): number {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  private compareTrips(a: Trip, b: Trip): number {
    switch (this.sortBy) {
      case 'nameAsc':
        return a.name.localeCompare(b.name);
      case 'nameDesc':
        return b.name.localeCompare(a.name);
      case 'priceAsc':
        return this.safeNumber(this.parsePrice(a.perPerson)) - this.safeNumber(this.parsePrice(b.perPerson));
      case 'priceDesc':
        return this.safeNumber(this.parsePrice(b.perPerson)) - this.safeNumber(this.parsePrice(a.perPerson));
      case 'startDesc':
        return this.safeNumber(this.parseStart(b.start)) - this.safeNumber(this.parseStart(a.start));
      case 'startAsc':
      default:
        return this.safeNumber(this.parseStart(a.start)) - this.safeNumber(this.parseStart(b.start));
    }
  }

  private safeNumber(value: number): number {
    return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
  }
}

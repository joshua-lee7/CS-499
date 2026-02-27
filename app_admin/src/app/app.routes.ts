import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'trips', pathMatch: 'full' },

  {
    path: 'trips',
    loadComponent: () =>
      import('./trip-listing/trip-listing').then(m => m.TripListing),
  },
  {
    path: 'trips/add',
    loadComponent: () =>
      import('./trip-add/trip-add').then(m => m.TripAdd),
  },
  {
    path: 'trips/:code/edit',
    loadComponent: () =>
      import('./trip-edit/trip-edit').then(m => m.TripEdit),
  },

  { path: '**', redirectTo: 'trips' },
];

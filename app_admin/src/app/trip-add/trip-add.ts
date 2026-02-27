import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Trip, TripDataService } from '../services/trip-data';

@Component({
  selector: 'app-trip-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './trip-add.html',
  styleUrl: './trip-add.css'
})
export class TripAdd {
  errorMsg = '';
  saving = false;

  model: Trip = {
    code: '',
    name: '',
    length: '',
    start: '',
    resort: '',
    perPerson: '',
    image: '',
    description: ''
  };

  constructor(private tripService: TripDataService, private router: Router) {}

  submit(form: NgForm): void {
    if (form.invalid) return;

    this.saving = true;
    this.errorMsg = '';

    this.tripService.addTrip(this.model).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/trips']);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = 'Add failed. Check server and required fields.';
        console.error(err);
      }
    });
  }
}

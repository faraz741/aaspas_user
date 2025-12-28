import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LocationService } from './services/location.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'aasPass';
  constructor(private locationService: LocationService) {}

  ngOnInit(): void {
    this.locationService.getCurrentLocation().then(
      (location) => {
        console.log('Location initialized: ', location);
      },
      (error) => {
        console.error('Error during app initialization: ', error);
      }
    );
  }

}

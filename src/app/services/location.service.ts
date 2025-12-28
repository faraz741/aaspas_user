import { Injectable } from '@angular/core';
import { Location } from '@angular/common';
@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private storageKey = 'cachedLocation';

  constructor(private location: Location) {}
  getCurrentLocation(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      const cacheExpiry = 3 * 60 * 1000; // 2 minutes
      const updateThreshold = 1 * 60 * 1000; // 1 minute
  
      // Check if location is already cached in local storage
      const cachedLocation = localStorage.getItem(this.storageKey);
      if (cachedLocation) {
        const { lat, lng, timestamp } = JSON.parse(cachedLocation);
  
        // If cache is valid, use it immediately
        if (Date.now() - timestamp < cacheExpiry) {
          console.log('Using cached location:', { lat, lng });
          resolve({ lat, lng });
  
          // If cache is near expiry, update it in the background
          if (Date.now() - timestamp > cacheExpiry - updateThreshold) {
            this.updateLocationInBackground();
          }
  
          return;
        } else {
          localStorage.removeItem(this.storageKey); // Clear expired cache
        }
      }
  
      // If no valid cache, fetch geolocation
      this.fetchGeolocation()
        .then((location) => {
          resolve(location);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
  
  // Fetch geolocation and update local storage
  private fetchGeolocation(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (position) {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              const location = { lat, lng, timestamp: Date.now() };
  
              localStorage.setItem(this.storageKey, JSON.stringify(location)); // Cache the location
              resolve(location);
            } else {
              reject('Position is null.');
            }
          },
          (error) => {
            console.error(error);
            switch (error.code) {
              case error.PERMISSION_DENIED:
                reject('Allow location to access this website');
                break;
              case error.POSITION_UNAVAILABLE:
                reject('Network error');
                break;
              case error.TIMEOUT:
                reject('The request to get user location timed out.');
                break;
              default:
                reject('An unknown error occurred.');
                break;
            }
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
      } else {
        reject('Geolocation is not supported by this browser.');
      }
    });
  }
  
  // Update geolocation in the background
  private updateLocationInBackground(): void {
    this.fetchGeolocation()
      .then((location) => {
        console.log('Updated location in background:', location);
      })
      .catch((error) => {
        console.error('Failed to update location in background:', error);
      });
  }

navigateBack(): void {
  this.location.back(); // Navigates to the previous route
}
}


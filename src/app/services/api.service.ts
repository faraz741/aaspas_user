import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  // apiUrl = 'https://ap-south-1.aws.data.mongodb-api.com/app/application-0-dgcxhrt/endpoint/';
  apiUrl = 'https://api-246icbhmiq-uc.a.run.app/'
  // apiUrl = 'http://localhost:3100/';
  imageUrl = 'http://98.80.36.64:5000/images/';
  baseUrl: string = 'https://aaspas.app'; 
  constructor(private http: HttpClient, private route: Router) { }

  getApi<T>(url: string): Observable<T> {
    return this.http.get<T>(this.apiUrl + url);
  };

  getApiNoCache<T>(url: string): Observable<T> {
    const headers = new HttpHeaders({ 'X-Bypass-Cache': 'true' });
    return this.http.get<T>(this.apiUrl + url, { headers });
  }

  isLogedIn() {
    return this.getToken() !== null;
  }

  postAPI<T, U>(url: string, data: U): Observable<T> {
    return this.http.post<T>(this.apiUrl + url, data);
  };


  setToken(token: string) {
    localStorage.setItem('tokenAuction', token);
  };

  getToken() {
    return localStorage.getItem('tokenAuction');
  };

  logout() {
    localStorage.removeItem('tokenAuction');
    localStorage.removeItem('userDetailAuc');
    this.route.navigateByUrl('/');

  };


  private dataKey = 'auctionData';

  setShop(data: any) {
    localStorage.setItem('shopDetailsAS', JSON.stringify(data));
  }

  getShop() {
    const data = localStorage.getItem('shopDetailsAS');
    return data ? JSON.parse(data) : null;
  }

  clearProducts() {
    localStorage.removeItem('auctionProducts');
  }

  isOpen(openTime: string, closeTime: string): boolean {
    const currentTime = new Date();
    const open = this.parseTime(openTime);
    const close = this.parseTime(closeTime);

    if (close <= open) {
      // Handle cases where closing time is past midnight
      return currentTime >= open || currentTime < close;
    }

    return currentTime >= open && currentTime < close;
  }

  private parseTime(timeString: string): Date {
    const [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours !== 12) {
      hours += 12;
    }
    if (modifier === 'AM' && hours === 12) {
      hours = 0;
    }

    const today = new Date();
    today.setHours(hours, minutes, 0, 0);
    return today;
  };


  placeholders = ['Search for Mobile Shops', 'Search for Electrician', 'Search for Fast Food', 'Search for Plumber','Search for AC Repair Shop', 'Search for MD Doctor','Search for Mens Shoes','Search for Cosmetic Shop','Search for Womens Doctor']
}

import { Injectable, signal } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private searchKeyword: string | null = null;
  private categoryId: string | null = null;
  private categoryName: string | null = null;
  private itemId: string | null = null;
  private karigarId: string | null = null;
  private itemName: string | null = null;
  private isReturning: boolean = false;
  searchClick = signal(false);
  private previousUrl: string | null = null;
  private currentUrl: string | null = null;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
 
        this.previousUrl = this.currentUrl;
        this.currentUrl = event.url;
      }
    });
  }

  getPreviousUrl(): string | null {
    return this.previousUrl;
  };



  setSearchKeyword(keyword: string | null) {
    this.searchKeyword = keyword;
    this.categoryId = null;
    this.itemId = null;
    this.isReturning = true; // Mark as returning
  }

  setCategoryId(categoryId: string | null, categoryName: string | null) {
    this.categoryId = categoryId;
    this.categoryName = categoryName;
    this.searchKeyword = null;
    this.itemId = null;
    this.isReturning = true; // Mark as returning
  }

  setItemId(itemId: string | null, itemName: string | null) {
    this.itemId = itemId;
    this.itemName = itemName;
    this.searchKeyword = null;
    this.categoryId = null;
    this.isReturning = true; // Mark as returning
  }
  setKarigarId(karigarId: string | null, categoryName: string | null) {
    this.karigarId = karigarId;
    this.categoryName = categoryName;
    this.searchKeyword = null;
    this.categoryId = null;
    this.itemId = null;
    this.isReturning = true; // Mark as returning
  }

  getActiveState() {
    if (this.searchKeyword) {
      return { type: 'keyword', value: this.searchKeyword };
    } else if (this.categoryId) {
      return { type: 'category', value: this.categoryId, label: this.categoryName };
    } else if (this.itemId) {
      return { type: 'item', value: this.itemId, label: this.itemName };
    }
     else if (this.karigarId) {
      return { type: 'karigar', value: this.karigarId, label: this.categoryName };
    }
    else {
      return { type: null, value: null };
    }
  }

  resetState() {
    this.searchKeyword = null;
    this.categoryId = null;
    this.categoryName = null;
    this.itemId = null;
    this.itemName = null;
    this.karigarId = null;
    this.isReturning = false; // Reset back navigation flag
  }

  isReturningFromDetails(): boolean {
    return this.isReturning;
  };


  private readonly STORAGE_KEY = 'recentShops';

  // Add a shop to localStorage
  addShop(shop: any): void {
    let shops = this.getShops(); // Retrieve existing shops
    // Check if the shop already exists in the list
    shops = shops.filter((s: any) => s._id !== shop._id); // Remove duplicates by ID

    // Add the shop to the start of the list (latest)
    shops.unshift(shop);

    // Keep only the latest 4 shops
    if (shops.length > 4) {
      shops = shops.slice(0, 4);
    }

    // Save updated list to localStorage
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(shops));
  }

  // Get shops from localStorage
  getShops(): any[] {
    const shops = localStorage.getItem(this.STORAGE_KEY);
    return shops ? JSON.parse(shops) : [];
  }

  // Clear all shops
  clearShops(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}


import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';

@Component({
  selector: 'app-searched-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './searched-list.component.html',
  styleUrl: './searched-list.component.css'
})
export class SearchedListComponent {
  location!: any;
  categoryId: string | null = null;
  categoryName: string | null = null;
  itemName: string | null = null;
  itemId: string | null = null;
  private destroy$ = new Subject<void>();
  @Input() id:number =0;
  page: number = 1; // Current page
  pageSize= 20;
  errorMessage: string | null = '';
  @ViewChild('searchInput') searchInput!: ElementRef;
  itemsData: any[] = [];
  categoryData: any[] = [];
  shopsData: any[] = [];
  searchSubject: Subject<string> = new Subject();
  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private _apiService: ApiService,
    public locationService: LocationService,
    private activatedRoute:ActivatedRoute
  ) {
this.requestLocation()
  }

  ngOnInit() {
    this.searchSubject
      .pipe(
        debounceTime(1000), // Wait 1 second after the last event
        distinctUntilChanged() // Only emit when the current value is different than the last
      )
      .subscribe((searchTerm) => {
        this.fetchItemsSuggestions(searchTerm);
      });

  this.activatedRoute.queryParams.pipe(takeUntil(this.destroy$)).subscribe((params) => {
    this.categoryId = params['category'] || null;
    this.itemId = params['itemId'] || null;
    if(this.categoryId){
      this.categoryName = params['categoryName']

      this._apiService.getApi(`user/getShopsByCategory?categoryId=${this.categoryId}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
        next: (resp: any) => {
      
          if(resp){
            this.shopsData = resp.items
          }
          // const newShops = resp.items || [];
          // this.data = [...this.data, ...newShops]; // Append new shops to the list
  
          // this.hasMoreData = newShops.length > 0; // If no more shops, stop fetching
          // this.isLoading = false;
          // this.page++; // Increment page number
        },
        error: (error) => {
          console.error(error.message);
          // this.isLoading = false;
        },
      });
   
    };
    if(this.itemId){
      this._apiService.getApi(`user/getShopsByItem?itemId=${this.itemId}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
        next: (resp: any) => {
      
          if(resp){
            this.shopsData = resp.items
          }
          // const newShops = resp.items || [];
          // this.data = [...this.data, ...newShops]; // Append new shops to the list
  
          // this.hasMoreData = newShops.length > 0; // If no more shops, stop fetching
          // this.isLoading = false;
          // this.page++; // Increment page number
        },
        error: (error) => {
          console.error(error.message);
          // this.isLoading = false;
        },
      });
    }
  });

    



  
if(!this.categoryId && !this.itemId){
  this.router.events.subscribe((event: any) => {
    if (this.searchInput && this.searchInput.nativeElement) {
      this.searchInput.nativeElement.focus();
      this.searchInput.nativeElement.click();

      setTimeout(() => {
        if (this.searchInput.nativeElement) {
        }
      }, 300);
    } else {
      console.error(
        'searchInput is undefined, element might not be rendered yet.'
      );
    }
  });

}
  }

  searchItems(event: any) {
    const searchTerm = event.target.value;
    this.searchSubject.next(searchTerm);
  }

  fetchItemsSuggestions(searchTerm: string) {
    if (searchTerm.trim().length == 0) {
      // this.suggestionData = [];
      return;
    }

    this._apiService.getApi(`user/getsearchShops?searchKeyWord=${searchTerm}&lat=${this.location.lat}&lng=${this.location.lng}`).subscribe({
      next: (res: any) => {
        this.itemsData = res.searchItems;
        this.categoryData = res.searchCategory;
        this.shopsData = res.searchShops;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  itemsClick(ck: any, item: string, name:string) {
    if (item === '') {
      // this.suggestionData = [];
      return;
    }

    if (ck == '1') {
      this.itemName = name;
      // const formData = {
      //   itemId: item,
      //   location: this.location,
      //   page:1,
      //   pageSize:20
      // };
      this._apiService.getApi(`user/getShopsByItem?lat=${this.location.lat}&lng=${this.location.lng}&itemId=${item}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
        next: (res: any) => {
          this.shopsData = res.items;
          this.itemsData = [];
          this.categoryData = [];
       
        },
        error: (err) => {
          this.itemsData = [];
          this.categoryData = [];
          this.shopsData = [];
          console.error(err);
        },
      });
    } else {
      this.categoryName = name
      // const formData = {
      //   categoryId: item,
      //   location: this.location,
      //   page:1,
      //   pageSize:20
      // };
      this._apiService.getApi(`user/getShopsByCategory?lat=${this.location.lat}&lng=${this.location.lng}&categoryId=${item}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
        next: (res: any) => {
          this.shopsData = res.items;
          this.itemsData = [];
          this.categoryData = [];
         
        },
        error: (err) => {
          this.itemsData = [];
          this.categoryData = [];
          this.shopsData = [];
          console.error(err);
        },
      });
    }
    
  };


  shopClick(id:any){
    // this._apiService.setShop(shop)
  
    this.router.navigate([`/details/${id}`]);
  };


  // shopClick(shop: any) {
  //   this._apiService.setShop(shop);

  //   this.router.navigate(['/details']);
  // }

  redirectToMap(coordinates: [number, number]): void {
    const [longitude, latitude] = coordinates;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    window.open(googleMapsUrl, '_blank');
  };

  requestLocation(): void {
    this.errorMessage = null;
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;
      },
      (error) => {
        this.errorMessage = error;
        console.error('Location Error: ', error);
        // Show modal or overlay asking the user to allow location
        // this.showPermissionModal();
      }
    );
  }

  ngOnDestroy(): void {
    // Emit the destroy signal
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, Observable, takeUntil } from 'rxjs';
import { CategoriesResponse } from 'src/app/Models/category';
import { karigarItem, karigarListResponse } from 'src/app/Models/karigarList';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';

@Component({
  selector: 'app-service-listing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './service-listing.component.html',
  styleUrl: './service-listing.component.css'
})
export class ServiceListingComponent {
loadedCategories: { [key: string]: boolean } = {};
  loadedShops: { [key: string]: boolean } = {};
  location!: any;
  loading = false;
  catrgoryCard = true;
  categoryId: string | null = null;
  categoryName: string | null = null;
  itemName: string | null = null;
  itemId: string | null = null;
  categoryImage: string | null = null;
  searchType: string = '';
  private destroy$ = new Subject<void>();
  @Input() id: number = 0;
  page: number = 1; // Current page
  pageSize = 20;
  errorMessage: string | null = '';
  @ViewChild('searchInput') searchInput!: ElementRef;
  itemsData: any[] = [];
  categoryData: any[] = [];
  shopsData: any[] = [];
  karigarList: karigarItem[] = [];
  karigarId!: string | null;
  searchKeyword!: string | null;
  searchSubject: Subject<string> = new Subject();
  activeState: any;
  ID:any;
  private isReturning: boolean = false;
  categories$!: Observable<CategoriesResponse>;

    constructor(
      private router: Router,
      private cdr: ChangeDetectorRef,
      private _apiService: ApiService,
      public locationService: LocationService,
      private activatedRoute: ActivatedRoute, private searchStateService: StateService, private signalService: SignalStateService
    ) {
  
    };

     ngOnInit() {
        this.requestLocation()
      
      };

      redirectToMap(coordinates: [number, number]): void {
        const [longitude, latitude] = coordinates;
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        window.open(googleMapsUrl, '_blank');
      };
    
      requestLocation(): void {
        this.loading = true;
        this.errorMessage = null;
        this.locationService.getCurrentLocation().then(
          (location) => {
            this.location = location;
            // this.loadState()
            this.handleQueryParams();
            this.loading = false;
          },
          (error) => {
            this.errorMessage = error;
            this.loading = false;
            console.error('Location Error: ', error);
            // Show modal or overlay asking the user to allow location
            // this.showPermissionModal();
          }
        );
      };


        handleQueryParams(): void {
        
      
          // Extract query parameters
          this.activatedRoute.queryParams.subscribe(queryParams => {
            this.categoryImage = queryParams['image']; // Decoded URL for the image
          });
     
          this.activatedRoute.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
            this.ID = params['id'] || null;
            this.searchType = params['searchType'];
       
         
          
              this.signalService.setSearchContext(params['name'], params['id'], "services", 'services', this.categoryImage);
              this.shopsData = [];
              this.categoryData = [];
              this.itemsData = [];
              this.catrgoryCard = false;
              this.categoryName = params['name'];
              console.log("router calling", params)
              this._apiService.getApi<karigarListResponse>(`user/getservicesByCategory?categoryId=${this.ID}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
                next: (resp) => {
      
                  if (resp.success) {
                    this.karigarList = resp.items;
                  }
                },
                error: (error) => {
                  console.error(error.message);
                },
              });
            
      
       
          });
        };


        shopClick(shop: any) {
 
  
    
            const formattedShopName = shop.karigar_name
            .toLowerCase()
            .replace(/&/g, 'and') // Replace '&' with 'and'
            .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
            .replace(/^-+|-+$/g, ''); 
            this.router.navigate(['/service',formattedShopName, shop._id]);
          
        
        };

        onShopImageLoad(shopId: string): void {
          this.loadedShops[shopId] = true; // Mark the shop image as loaded
        };


        clearQueryParams() {
          this.signalService.searchContext.set(null);
       this.router.navigate(['/search'])
          
      
        };


    



        generateHeading(heading:any) {
          return `${heading} Near Me`;
  
          if (heading.toLowerCase().includes('shop')) {
          } else {
          return`${heading} Shops Near Me`;
          }
        }
}

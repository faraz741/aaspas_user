import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, Observable, takeUntil } from 'rxjs';
import { CategoriesResponse } from 'src/app/Models/category';
import { karigarItem, karigarListResponse } from 'src/app/Models/karigarList';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';

@Component({
  selector: 'app-properties-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './properties-list.component.html',
  styleUrl: './properties-list.component.css'
})
export class PropertiesListComponent {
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
  type: string = '';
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
            this.type = params['type'];

      
            if (this.type == 'item') {
              this.signalService.setSearchContext(params['name'], params['id'], "Items", 'Shop', null);
              this.itemName = params['name'];
         
              this.shopsData = [];
              this.itemsData = [];
              this.categoryData = [];
              this.karigarList = [];
              this.catrgoryCard = false;
              this._apiService.getApi(`prop/getPropertyByItem?itemId=${this.ID}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
                next: (resp: any) => {
      
                  if (resp.success) {
                    this.shopsData = resp.items;
                  }
                },
                error: (error) => {
                  console.error(error.message);
                },
              });
            }
 

            if ( this.type == 'category') {
              this.signalService.setSearchContext(params['name'], params['id'], "Category", 'Shop', this.categoryImage);
              this.categoryData = [];
              this.itemsData = [];
              this.karigarList = [];
              this.catrgoryCard = false;
              this.categoryName = params['name'];
       
              this._apiService.getApi(`prop/getPropertiesByCategoryId?categoryId=${this.ID}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
                next: (resp: any) => {
                  if (resp.success) {
                    this.shopsData = resp.items;
                    console.log(this.shopsData)
                  }
                },
                error: (error) => {
                  console.error(error.message);
                },
              });
            }
            if ( this.type == 'Rented') {
              this.signalService.setSearchContext(params['name'], params['id'], "Category", 'Shop', this.categoryImage);
              this.categoryData = [];
              this.itemsData = [];
              this.karigarList = [];
              this.catrgoryCard = false;
              this.categoryName = params['name'];
       
              this._apiService.getApi(`prop/getPropertiesByCategoryId?categoryId=${this.ID}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
                next: (resp: any) => {
                  if (resp.success) {
                    this.shopsData = resp.items;
                    console.log(this.shopsData)
                  }
                },
                error: (error) => {
                  console.error(error.message);
                },
              });
            }
            if ( this.type == 'Sale') {
              this.signalService.setSearchContext(params['name'], params['id'], "Category", 'Shop', this.categoryImage);
              this.categoryData = [];
              this.itemsData = [];
              this.karigarList = [];
              this.catrgoryCard = false;
              this.categoryName = params['name'];
       
              this._apiService.getApi(`prop/getPropertiesByCategoryId?categoryId=${this.ID}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
                next: (resp: any) => {
                  if (resp.success) {
                    this.shopsData = resp.items;
                    console.log(this.shopsData)
                  }
                },
                error: (error) => {
                  console.error(error.message);
                },
              });
            }
      
       
          });
        };


        shopClick(shop: any) {

            this.router.navigate([`/propertyDetails`, shop._id]);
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

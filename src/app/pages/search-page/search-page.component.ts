import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  Input,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd, ActivatedRoute, RouterLink, NavigationStart, RouterEvent } from '@angular/router';
import { debounceTime, distinctUntilChanged, filter, map, Observable, pipe, Subject, takeUntil } from 'rxjs';
import { CategoriesResponse } from 'src/app/Models/category';
import { karigarItem, karigarListResponse } from 'src/app/Models/karigarList';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './search-page.component.html',
  styleUrls: ['./search-page.component.css'],
})
export class SearchPageComponent {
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
  private isReturning: boolean = false;
  categories$!: Observable<CategoriesResponse>;
  private intervalId: any;
  private index: number = 0;
  categoryType: string = '';
  searchComputedSignal = computed(() => {
    this.signalService.searchContext()
  })
  placeholder: string = this._apiService.placeholders[0]
  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private _apiService: ApiService,
    public locationService: LocationService,
    private activatedRoute: ActivatedRoute, private searchStateService: StateService, private signalService: SignalStateService
  ) {
this.activatedRoute.queryParamMap.subscribe(params => {
  this.categoryType = params.get('type') || '';
  console.log(this.categoryType);
})
  };

  getData() {
    // this.categories$ = this._apiService.getApi('user/getUserCategoriess');
    this.categories$ = this._apiService.getApi('user/getUserCategoriess').pipe(
      map((response:any )=> ({
        
        items: this.categoryType 
      ? response.items.filter((item: any) => item.type === this.categoryType) // ✅ Apply filter if `categoryType` is not empty
      : response.items // ✅ No filter applied if `categoryType` is empty
      }))
    );
  };

  ngOnInit() {
    this.requestLocation()
    this.getData();

    this.searchSubject
      .pipe(
        debounceTime(400), // Wait 1 second after the last event
        distinctUntilChanged() // Only emit when the current value is different than the last
      )
      .subscribe((searchTerm) => {
        this.getshopSuggestions(searchTerm);
      });

    this.startPlaceholderRotation()

  };

  startPlaceholderRotation() {
    this.intervalId = setInterval(() => {
      this.index = (this.index + 1) % this._apiService.placeholders.length;

      this.placeholder = this._apiService.placeholders[this.index];
      this.cdr.detectChanges()
    }, 2500);
  }

  loadState(): void {
    const getSignals = this.signalService.searchContext()

    if (getSignals?.searchBy == 'Category') {
      this.catrgoryCard = false;
      this.getShopsByCategory(getSignals.name, getSignals.keys, getSignals.categoryImage)
    } else if (getSignals?.searchBy == 'Items') {
      this.catrgoryCard = false;
      this.getShopsByItems(getSignals.name, getSignals.keys)
    } else if (getSignals?.searchBy == 'Search') {
      this.searchKeyword = getSignals?.keys;
      this.catrgoryCard = false;
      this.fetchItemsSuggestions(getSignals.keys)
    } else if (getSignals?.searchBy == 'Karigar') {
      this.catrgoryCard = false;
      this.getKarigarByCategory(getSignals.name, getSignals.keys, getSignals.categoryImage)
    } else {
      this.catrgoryCard = true;

    }
    // loadState(): void {

    //   this.activeState = this.searchStateService.getActiveState();

    //   if (this.activeState.type === 'keyword') {
    //     this.catrgoryCard = false;
    //     this.searchKeyword = this.activeState.value;
    //     this.fetchItemsSuggestions(this.searchKeyword);
    //   } else if (this.activeState.type === 'category') {
    //     this.categoryId = this.activeState.value;
    //     this.categoryName = this.activeState.label;
    //     this.itemsClick('2', this.categoryId, this.categoryName , 'Shop');
    //   } else if (this.activeState.type === 'item') {
    //     this.itemId = this.activeState.value;
    //     this.itemName = this.activeState.label;
    //     this.itemsClick('1', this.itemId, this.itemName , 'item');
    //   } 
    //    else if (this.activeState.type === 'karigar') {
    //     console.log(this.activeState)
    //     this.karigarId = this.activeState.value;
    //     this.categoryName = this.activeState.label;
    //     this.itemsClick('2', this.karigarId, this.categoryName, 'Karigar');
    //   } 
    //   else {
    //     this.resetState();
    //   }
    // }
  }
  onCategoryImageLoad(categoryId: string): void {
    this.loadedCategories[categoryId] = true;
  }
  searchItems(event: any) {
    const searchTerm = event.target.value;
    this.searchKeyword = searchTerm;
    console.log(this.searchKeyword);
    if (this.searchKeyword!.length > 0) {
      this.clearQueryParams()
      this.catrgoryCard = false;
      this.fetchItemsSuggestions(searchTerm);
      this.searchSubject.next(searchTerm);
    } else {
      this.catrgoryCard = true;
      this.karigarId = null;
      this.shopsData = [];
      this.categoryId = null;
      this.itemId = null;
      this.clearQueryParams()
    }
  };


  fetchItemsSuggestions(searchTerm: string) {
    this.karigarList = [];
    this.shopsData = []
    this.itemName = null;
    this.categoryName = null;
    this.categoryId = null;
    this.itemId = null;
    this.karigarId = null;
    if (searchTerm?.trim().length == 0) {
      // this.suggestionData = [];
      return;
    }
    this.signalService.setSearchContext('Search', searchTerm, "Search", 'Search', null)

    this._apiService.getApi(`user/getsearchedItemsCategory?searchKeyWord=${searchTerm}`).subscribe({
      next: (res: any) => {

        this.itemsData = res.searchItems;
        this.categoryData = res.searchCategory;
      },
      error: (err) => {
        console.error(err);
      },
    });
  };

  getshopSuggestions(searchTerm: string) {
    this.karigarList = [];
    this.shopsData = []
    this.itemName = null;
    this.categoryName = null;
    this.categoryId = null;
    this.itemId = null;
    this.karigarId = null;
    if (searchTerm?.trim().length == 0) {
      // this.suggestionData = [];
      return;
    }


    this._apiService.getApi(`user/getOnlySearchShops?searchKeyWord=${searchTerm}&lng=${this.location.lng}&lat=${this.location.lat}`).subscribe({
      next: (res: any) => {

        this.shopsData = res.searchShops;

      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  itemsClick(ck: any, id: any, name: any, categoryType: string, image: string | null) {
    if (id === '') {
      // this.suggestionData = [];
      return;
    }
    this.searchKeyword = null;
    this.itemId = null;
    this.categoryId = null;
    this.karigarId = null;
    this.catrgoryCard = false;
    if (ck == '1') {
    
      if(categoryType == 'properties'){
        this.router.navigate(['/properties', 'item', name, id]);
        this.signalService.setSearchContext(name, id, "Item", categoryType, image);
        return
      }else if(categoryType == 'services'){
        this.router.navigate(['/service_listing', 'item', name, id]);
        this.signalService.setSearchContext(name, id, "Item", categoryType, image);
        return
      }else{
        this.router.navigate(['/shop_listing', 'item', name, id]);
        this.signalService.setSearchContext(name, id, "Item", categoryType, image);
        this.getShopsByItems(name, id)
      }

    } else {

      if (categoryType == 'shops') {
        this.router.navigate(['/shop_listing', 'category', name, id], {
          queryParams: { image: image }
        });
        this.signalService.setSearchContext(name, id, "Category", categoryType, image);
        // this.getShopsByCategory(name, id, image)
      } else if (categoryType == 'services') {

        this.signalService.setSearchContext(name, id, "services", categoryType, image);
        this.router.navigate(['/service_listing', name, id], {
          queryParams: { image: image }
        });
        // this.getKarigarByCategory(name, id, image)

      } else if (categoryType == 'properties') {

        this.signalService.setSearchContext(name, id, "category", categoryType, image);
        this.router.navigate(['/properties', 'category', name, id], {
          queryParams: { image: image }
        });
      } else if (categoryType == 'Sale') {
        this.signalService.setSearchContext(name, id, "Sale", categoryType, image);
        this.router.navigate(['/properties', 'Sale', name, id], {
          queryParams: { image: image }
        });
      }
    }
  };


  resetState(): void {
    // Reset local state variables
    this.searchKeyword = '';
    this.categoryId = '';
    this.categoryName = '';
    this.itemId = '';
    this.karigarId = '';
    this.itemName = '';
  }

  shopClick(shop: any) {

    if (this.signalService.searchContext()?.type == 'Shop') {
      const formattedShopName = shop.shopName
        .toLowerCase()
        .replace(/&/g, 'and') // Replace '&' with 'and'
        .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
        .replace(/^-+|-+$/g, '');
      this.router.navigate([`/details`, formattedShopName, shop._id]);
    }
    if (this.signalService.searchContext()?.type == 'Karigar') {
      this.router.navigate(['/service', shop._id]);
    }
    if (this.signalService.searchContext()?.type == 'Search') {
      const formattedShopName = shop.shopName
        .toLowerCase()
        .replace(/&/g, 'and') // Replace '&' with 'and'
        .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
        .replace(/^-+|-+$/g, '');
      this.router.navigate([`/details`, formattedShopName, shop._id]);
    }
    // this.searchStateService.addShop(shop);
  };

  getRecentShops(): any[] {
    return this.searchStateService.getShops();
  }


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
    this.loading = true;
    this.errorMessage = null;
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;
        this.loadState()
        // this.handleQueryParams();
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

  isReturningFromDetails(): boolean {
    return this.isReturning;
  };

  getShopsByItems(name: string, key: string) {
    this.itemName = name;
    this._apiService.getApi(`user/getShopsByItem?lat=${this.location.lat}&lng=${this.location.lng}&itemId=${key}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.shopsData = res.items;
        this.itemsData = [];
        this.categoryData = [];
        this.karigarList = []

      },
      error: (err) => {
        this.itemsData = [];
        this.categoryData = [];
        this.shopsData = [];

      },
    });
  };

  getShopsByCategory(name: string, key: string, image: string | null) {
    this.categoryName = name;
    this.categoryImage = image;
    this._apiService.getApi(`user/getShopsByCategory?lat=${this.location.lat}&lng=${this.location.lng}&categoryId=${key}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.shopsData = res.items;
        this.itemsData = [];
        this.categoryData = [];
        this.karigarList = []

      },
      error: (err) => {
        this.itemsData = [];
        this.categoryData = [];
        this.shopsData = [];
        console.error(err);
      },
    });
  };
  getKarigarByCategory(name: string, key: string, image: string | null) {
    this.categoryName = name;
    this.categoryImage = image
    this._apiService.getApi<karigarListResponse>(`user/getKarigarByCategory?categoryId=${key}&lat=${this.location.lat}&lng=${this.location.lng}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
      next: (resp) => {

        if (resp.success) {
          this.itemsData = [];
          this.shopsData = [];
          this.categoryData = [];
          this.karigarList = resp.items;
        }
      },
      error: (error) => {
        console.error(error.message);
      },
    });
  };

  updateSearchParams(newParams: any) {
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: newParams, // Replace all query params
    });
  };

  onShopImageLoad(shopId: string): void {
    this.loadedShops[shopId] = true; // Mark the shop image as loaded
  }
  clearQueryParams() {
    this.signalService.searchContext.set(null);
    this.karigarList = [];
    this.shopsData = [];
    this.itemName = null;
    this.categoryName = null;
    this.karigarId = null;
    this.categoryId = null;
    this.itemId = null;
    this.itemsData = [];
    this.categoryData = []
    this.catrgoryCard = true

  }

  ngOnDestroy(): void {
    // Emit the destroy signal
    this.destroy$.next();
    this.destroy$.complete();

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}

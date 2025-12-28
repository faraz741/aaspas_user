import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationService } from 'src/app/services/location.service';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { catchError, debounceTime, filter, fromEvent, map, Observable, of, Subject, Subscription, takeUntil, tap } from 'rxjs';
import { CategoriesResponse, SearchCategory } from 'src/app/Models/category';
// Import your library

import { FilterCategoriesPipe } from 'src/app/helper/filter-categories-pipe.pipe';
import { FormsModule } from '@angular/forms';
import { SearchShop, SearchShopsResponse } from 'src/app/Models/shops';
import { SwiperModule } from 'swiper/angular';

// import Swiper core and required modules
import SwiperCore, { FreeMode, Swiper, SwiperOptions } from 'swiper';
import { SwiperComponent } from 'swiper/angular';
import { StateService } from 'src/app/services/state.service';
import { SignalStateService } from 'src/app/services/signal-state.service';

// install Swiper modules
SwiperCore.use([FreeMode]);

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, SwiperModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {

  swiperConfig: SwiperOptions = {
    slidesPerView: 3,

    loopAdditionalSlides: 5,
    spaceBetween: 10,
    freeMode: {
      enabled: true,
      sticky: true,
      momentum: true,
      momentumBounce: false,
    },
    lazy: true,
    speed: 500,
    observeParents: true,
    observeSlideChildren: true,
  
  };
  @ViewChild(SwiperComponent, { static: false }) swiperComponent: SwiperComponent | undefined;
  swiper: any; // The Swiper instance
  loading = false;
  isScrollLoading = false;
  loadedCategories: { [key: string]: boolean } = {};
  isInitialized: boolean = false;

  searchText: string = '';
  location!: any;
  data: any[] = [];
  loadedShops: { [key: string]: boolean } = {};
  categories: SearchCategory[] = [];
  shops$!: Observable<SearchShopsResponse>;
  page: number = 1; // Current page
  currentReelPage: number = 1; // Current page
  hasMoreData: boolean = true; // To stop further API calls if no more data
  scrollSubscription!: Subscription;
  errorMessage: string | null = '';
  isSwiperReady = false;
  private destroy$ = new Subject<void>();
  placeholder :string =this._apiService.placeholders[0]
  currentFullscreenVideo: HTMLVideoElement | null = null;

  videos: any[] = [];
  private intervalId: any;
  private index: number = 0;
  currentShopName: string = ''; // Current shop name for fullscreen
  currentVideo: HTMLVideoElement | null = null;
  constructor(private locationService: LocationService, private cdr: ChangeDetectorRef, private signalState: SignalStateService, private searchStateService: StateService, private _apiService: ApiService, private route: Router) {
  };
  slickInit(e: any) {
    console.log('slick initialized');
  };
  breakpoint(e: any) {
    console.log('breakpoint');
  }

  afterChange(e: any) {
    console.log('afterChange');
  }

  beforeChange(e: any) {
    console.log('beforeChange');
  }
  ngOnInit(): void {
    this.signalState.searchContext.set(null);

    this.getData();
    this.getShopReels()
    this.requestLocation();

    this.startPlaceholderRotation();
  
  };

  startPlaceholderRotation() {
    this.intervalId = setInterval(() => {
      this.index = (this.index + 1) % this._apiService.placeholders.length;
   
      this.placeholder = this._apiService.placeholders[this.index];
      this.cdr.detectChanges()
    }, 2500);
  }




  requestLocation(): void {

    this.errorMessage = null
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;

        this.getShopsData();
      },
      (error) => {

        this.location = null;
        this.loading = false
        this.errorMessage = error;
        this.cdr.markForCheck()
        console.error('Location Error: ', error);
        // Show modal or overlay asking the user to allow location
        // this.showPermissionModal();
      }
    );
  }
  getData() {
    this.loading = false; // Start loading

    this._apiService.getApi<CategoriesResponse>('user/getCategory?page=1&pageSize=12')
      .subscribe({
        next: (res) => {

          this.categories = res.items;
          this.loading = false; // Stop loading on success
        },
        error: (error) => {
          console.error('Location Error: ', error);

          this.loading = false; // Stop loading on error
        },
      });
  };
  getALLCategories() {
    this._apiService.getApi<CategoriesResponse>('user/getUserCategoriess').subscribe({
      next: (res) => {
        this.categories = res.items;
        setTimeout(() => {
          if (this.swiperComponent?.swiperRef) {
            this.swiperComponent.swiperRef.update();
          }
        }, 100);
        this.cdr.detectChanges()


      },
      error: (error) => {
      },
    });
  };

  onSwiper2(swiper: any) {
    this.swiper = swiper
    // console.log(swiper);
  }
  onSwiper(swiper: any) {

    // console.log(swiper);
  }
  onSlideChange() {
    // console.log('slide change');
  }

  getShopsData() {

    this._apiService
      .getApi(`user/getAllShopss?lng=${this.location.lng}&lat=${this.location.lat}&page=${this.page}&pageSize=50`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          const newShops = resp.items || [];
          this.data = [...this.data, ...newShops]; // Append new shops to the list
  
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error(error.message);
          this.isScrollLoading = false; // Reset loading state on error
        },
      });
  }
 

  getShopReels() {

    this._apiService.getApi(`video/getBunnyVideos?page=${this.currentReelPage}&pageSize=${30}&area=${'Khajrana'}`).pipe(takeUntil(this.destroy$)).subscribe({
      next: (resp: any) => {
        this.videos = resp.videos;

        setTimeout(() => {
          this.swiperComponent?.swiperRef?.update();

        }, 1000);
        this.cdr.markForCheck();

      },
      error: (error) => {
        console.error(error.message);

      },
    });
  };





  trackByVideo(index: number, video: any): string {

    return video._id; // Assuming `id` uniquely identifies each video
  }
  trackByCategory(index: number, video: any): string {

    return video._id; // Assuming `id` uniquely identifies each video
  }



  onCategoryImageLoad(categoryId: string): void {
    this.loadedCategories[categoryId] = true; // Mark the category image as loaded
  }

  onShopImageLoad(shopId: string): void {
    this.loadedShops[shopId] = true; // Mark the shop image as loaded
  }


  redirectToMap(coordinates: [number, number]): void {
    const [longitude, latitude] = coordinates;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    window.open(googleMapsUrl, '_blank');
  };

  shopClick(shop: any) {
    // this._apiService.setShop(shop)
    const formattedShopName = shop.shopName
      .toLowerCase()
      .replace(/&/g, 'and') // Replace '&' with 'and'
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
      .replace(/^-+|-+$/g, '');
    this.route.navigate([`/details`, formattedShopName, shop._id]);
  };

  onCategoryClick(id: any, type: string, catname: string, image: string) {
    if (type === 'shops') {
      this.signalState.setSearchContext(catname, id, 'Category', type, image)
      this.route.navigate(['/shop_listing', 'category', catname, id], {
        queryParams: { image: image }
      });
    } else if (type == 'services') {
      this.signalState.setSearchContext(catname, id, 'services', type, image)
      this.route.navigate(['/service_listing', catname, id], {
        queryParams: { image: image }
      });
    }else if (type == 'properties') {
      this.signalState.setSearchContext(catname, id, 'properties', type, image)
      this.route.navigate(['/properties','category', catname, id], {
        queryParams: { image: image }
      })
    }
  }


  trackByCategoryName(index: number, slide: any): string {
    return slide.category_image;
  }




  updateSearchClick() {
    this.searchStateService.searchClick.set(true)
  }

  openVideoPlayer(index: number): void {
    console.log("video open");
    this.route.navigate(['/reels'], {
      state: { videos: this.videos, currentIndex: index },
    });
  }



  setToStart(videoElement: HTMLVideoElement): void {
    videoElement.currentTime = 0; // Ensure it starts at the first frame
  };

  removePreloader(event: Event) {
    const imgElement = event.target as HTMLImageElement;
    const parent = imgElement.parentElement; // Get the parent container
    if (parent) {
      const preloader = parent.querySelector('.swiper-lazy-preloader');
      if (preloader) {
        preloader.remove(); // Remove the preloader
      }
    }
  };

  handleThumbnailLoad(video: any): void {
    video.loaded = true; // Mark this thumbnail as loaded
  }

  ngOnDestroy(): void {
    if (this.scrollSubscription) {
      this.scrollSubscription.unsubscribe();
    };

    this.destroy$.next(); // Emit value to complete all subscriptions
    this.destroy$.complete(); // Close the subject
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  };



}

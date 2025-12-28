import { ChangeDetectorRef, Component, HostListener, Input, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationStart, Router, RouterLink } from '@angular/router';
import { debounceTime, Subscription, take } from 'rxjs';
import { ShopDetails, ShopDetailsResponse } from 'src/app/Models/shopDetails';
import { SearchShop } from 'src/app/Models/shops';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SwiperComponent, SwiperModule } from 'swiper/angular';
import SwiperCore, { Autoplay, FreeMode, Navigation, Pagination } from 'swiper';
import { StateService } from 'src/app/services/state.service';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { Meta, Title } from '@angular/platform-browser';

import { NgOptimizedImage } from '@angular/common'
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
// install Swiper modules
SwiperCore.use([FreeMode, Navigation, Pagination,Autoplay]);
@Component({
  standalone: true,
  imports: [SwiperModule, CommonModule, RouterLink,NgxSkeletonLoaderModule,],
  selector: 'app-shop-details',
  templateUrl: './shop-details.component.html',
  styleUrls: ['./shop-details.component.css']
})
export class ShopDetailsComponent {
  shopName!: string;
  shopId!: string;
  isProgrammaticClose = false;
  animation = 'pulse';
  shopData: ShopDetails[] = [];
  private subscription: Subscription = new Subscription();
  isBigImageLoaded = false;
  modalDisplay = false;
  isInitialized: boolean = false;
  loadedImages = false;
  shopImages: any[] = [];
  shopItems: any[] = [];
  shopCategory: any[] = [];
  relatedshops: SearchShop[] = []
  id: string = '';
  location!: any;
  page: number = 1; // Current page
  isLoading: boolean = false; // Loading state
  hasMoreData: boolean = true; // To stop further API calls if no more data
  scrollSubscription!: Subscription;
  errorMessage: string | null = '';
  searchKeyword!: string;
  categoryId: any;
  showPopup: boolean = false;
  currentSlide: number = 0;
  defaultImageUrl: string = 'https://aaspas.app/assets/img/AaspasLogo.png';
  selectedImageUrl: string = '';
  status = 'Closed'
  daysOfWeek = [
    { name: 'M', isOpen: true },
    { name: 'T', isOpen: true },
    { name: 'W', isOpen: true },
    { name: 'T', isOpen: true },
    { name: 'F', isOpen: true },
    { name: 'S', isOpen: false }, // Example: Shop is closed on Saturday
    { name: 'S', isOpen: false }  // Example: Shop is closed on Sunday
  ];
  constructor(private router: Router, private activatedRoute: ActivatedRoute, private meta: Meta, private cdr: ChangeDetectorRef,
    private title: Title, private _apiService: ApiService, private location2: Location, public locationService: LocationService, public stateService: StateService, public signalState: SignalStateService) { }


  ngOnInit(): void {
    this.shopName = this.activatedRoute.snapshot.paramMap.get('name') || '';
    this.shopId = this.activatedRoute.snapshot.paramMap.get('id') || '';

    // Ensure location request only happens once
    if (!this.isInitialized) {
      this.isInitialized = true;
      this.requestLocation();
    }
  }


  handleBackNavigation(): void {
    if (this.modalDisplay) {
      // Close the modal if it's open
      this.modalDisplay = false;

      // Remove the modal state from history
      if (history.state?.isModal) {
        history.back();
      }
    } else {
      // If modal is not open, navigate back normally
      this.locationService.navigateBack();
    }
  }

  onImageLoad(imageKey: any): void {
   
      this.loadedImages = true;
     
    
  }
  requestLocation(): void {
    this.errorMessage = null
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;
        this.activatedRoute.params.subscribe(params => {
          this.id = params['id']; // Automatically decoded

        });
        this.getShopsData(this.id);
      },
      (error) => {
        this.errorMessage = error;
        console.error('Location Error: ', error);
    
      }
    );
  };
  onSwiper(swiper: any) {

  }

  getShopsData(id: any) {

    this._apiService.getApi<ShopDetailsResponse>(`user/getShopsDetailsById?id=${id}&lng=${this.location.lng}&lat=${this.location.lat}`).subscribe({
      next: (resp) => {
        const newShops = resp.items || [];
        this.shopData = newShops;
        this.status = this._apiService.isOpen(this.shopData[0].openTime, this.shopData[0].closeTime) ? 'Open' : 'Closed';
        if (this.shopData[0].shopImages) {
          this.shopImages = this.shopData[0].shopImages
            .filter(items => items?.url) // Ensure `url` is defined
            .sort((a, b) => {
              const order: { [key: string]: number } = {
                bigImage: 0,
                image1: 1,
                image2: 2,
                image3: 3,
                image4: 4,
              };

              const aOrder = order[a.key] ?? Number.MAX_SAFE_INTEGER; // Default large value for unknown keys
              const bOrder = order[b.key] ?? Number.MAX_SAFE_INTEGER;

              return aOrder - bOrder;
            })
            .map(items => items.url); // Extract URLs only
        }


        console.log(this.shopImages)
        const bigImage = this.shopImages?.find(image => image.key === 'bigImage');
        // bigImage = { key: 'bigImage', url: 'https://example.com/image.png' }
        this.selectedImageUrl = bigImage?.url || this.defaultImageUrl;


        this.getItemsBycategory()
        this.getRelatedShops()
        this.isLoading = false;

      },
      error: (error) => {
        console.error(error.message);
        this.isLoading = false;
      },
    });
  };

  openNewShow(shop: any) {
    const formattedShopName = shop.shopName
      .toLowerCase()
      .replace(/&/g, 'and') // Replace '&' with 'and'
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
      .replace(/^-+|-+$/g, '');
    this.router.navigate([`/details`, formattedShopName, shop._id]);
    window.scrollTo(0, 0);
    this.requestLocation()
  }
  getItemsBycategory() {

    this._apiService.getApi<any>(`user/getShopsCatItems?id=${this.id}`).subscribe({
      next: (resp) => {
        this.shopItems = resp.items;
        this.shopCategory = resp.category;
      },
      error: (error) => {
        console.error(error.message);

      },
    });
  };

  getImageUrl(key: string): string {
    const shopImages = this.shopData[0]?.shopImages || [];
    const image = shopImages.find(img => img.key === key);
    return image?.url || 'assets/img/shopPlaceholder.png';
  };



  openImagePopup(index: number): void {
    if (this.shopImages.length > 0) {
      this.currentSlide = index;
      this.signalState.setshopImagesData(this.shopImages, this.shopData[0].shopName, this.shopData[0].address, this.shopData[0].phoneNo, this.shopData[0].location.coordinates, this.currentSlide);
      this.router.navigate(['/images'])
    }
  };


  makeCall(phoneNumber: number): void {
    if (phoneNumber) {
      window.location.href = `tel:${phoneNumber}`;
    } else {
      console.warn('Phone number is not available.');
    }
  }



  onItemsClick() {

  };





  redirectToMap(coordinates: [number, number]): void {
    const [longitude, latitude] = coordinates;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    window.open(googleMapsUrl, '_blank');
  };


  closeModal() {

    this.modalDisplay = false;

    // Set the flag to true for programmatic history changes
    this.isProgrammaticClose = true;

    // If the current state is modal, pop it
    if (history.state?.isModal) {
      history.back();
    }


    setTimeout(() => {
      this.isProgrammaticClose = false;
    }, 100); // Adjust the timeout if needed
  };


  getRelatedShops() {
    if (this.shopData[0].featuredCategories?.length > 0) {
      const featuredCategoriesString = this.shopData[0].featuredCategories.join(',');
      this._apiService.getApi(`user/getRelatedShops?featureCategoryId=${featuredCategoriesString}&lat=${this.location.lat}&lng=${this.location.lng}&page=${1}&pageSize=${20}`).subscribe({
        next: (resp: any) => {

          if (resp) {
            const related = resp.items;
            this.relatedshops = related.filter((items: any) => items._id != this.id);

          }
        },
        error: (error) => {
          console.error(error.message);

        },
      });

    }
  };

  updateSearchClick() {
    this.signalState.searchContext.set(null);
    console.log(this.signalState.searchContext());
    this.router.navigate([`/search`]);
  };

  generateShopLink(): string {
    const formattedShopName = this.shopName
      .toLowerCase()
      .replace(/&/g, 'and') // Replace '&' with 'and'
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading or trailing hyphens

    return `${this._apiService.baseUrl}/details/${formattedShopName}/${this.shopId}`;
  }

  shareOnWhatsApp(): void {
    const shopLink = this.generateShopLink();
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
      `Check out this shop: ${shopLink}`
    )}`;
    window.open(whatsappUrl, '_blank');
  };

  updateMetaTags(): void {
    const pageTitle = `${this.shopName} - Aaspas`;
    const pageDescription = `Discover services and products offered by ${this.shopName}. Find nearby shops and services with Aaspas.`;
    const pageImage = `${this.selectedImageUrl}`; // Replace with your dynamic logo path

    // Set the title
    this.title.setTitle(pageTitle);

    // Update meta tags
    this.meta.updateTag({ name: 'description', content: pageDescription });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: pageDescription });
    this.meta.updateTag({ property: 'og:image', content: pageImage });
    this.meta.updateTag({ property: 'og:url', content: window.location.href });
  }

  ngOnDestroy(): void {
    // Clean up subscription to prevent memory leaks
    this.subscription.unsubscribe();
  }


}

import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { Subscription } from 'rxjs';
import { Property, propertyDetailsResponse, } from 'src/app/Models/propertyDetails';
import { ShopDetails, ShopDetailsResponse } from 'src/app/Models/shopDetails';
import { SearchShop } from 'src/app/Models/shops';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';
import { SwiperModule } from 'swiper/angular';
import SwiperCore, { Autoplay, FreeMode, Swiper, SwiperOptions } from 'swiper';
SwiperCore.use([FreeMode, Autoplay]);
@Component({
  selector: 'app-properties-details',
  standalone: true,
  imports: [SwiperModule, CommonModule, RouterLink,NgxSkeletonLoaderModule,],
  templateUrl: './properties-details.component.html',
  styleUrl: './properties-details.component.css'
})
export class PropertiesDetailsComponent {
  shopName!: string;
  propertyId!: string;
  isProgrammaticClose = false;
  animation = 'pulse';
  propertyData: Property[] = [];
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
  currentSlide: number = 1;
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
    private title: Title, private _apiService: ApiService,  public locationService: LocationService, public stateService: StateService, public signalState: SignalStateService) { }


  ngOnInit(): void {
 
    this.propertyId = this.activatedRoute.snapshot.paramMap.get('id') || '';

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
   
      this.locationService.navigateBack();
    }
  }

  onImageLoad(imageKey: any): void {
   
      this.loadedImages = true;  
  };

  requestLocation(): void {
    this.errorMessage = null
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;
        this.activatedRoute.params.subscribe(params => {
          this.id = params['id']; 

        });
        this.getProertiesById(this.id);
      },
      (error) => {
        this.errorMessage = error;
        console.error('Location Error: ', error);
    
      }
    );
  };
  onSwiper(swiper: any) {

  }

  getProertiesById(id: any) {

    this._apiService.getApi<propertyDetailsResponse>(`prop/getPropertyByID?id=${id}`).subscribe({
      next: (resp) => {
        const newShops = resp.items || [];
        this.propertyData = newShops;
    
        if (this.propertyData[0].images) {
          this.shopImages = this.propertyData[0].images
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

  getImageUrl(key: string): string {
    const shopImages = this.propertyData[0]?.images || [];
    const image = shopImages.find(img => img.key === key);
    return image?.url || 'assets/img/shopPlaceholder.png';
  };



  openImagePopup(index: number): void {
    if (this.shopImages.length > 0) {
      this.currentSlide = index;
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

      // this._apiService.getApi(`user/getRelatedShops?featureCategoryId=${featuredCategoriesString}&lat=${this.location.lat}&lng=${this.location.lng}&page=${1}&pageSize=${20}`).subscribe({
      //   next: (resp: any) => {

      //     if (resp) {
      //       const related = resp.items;
      //       this.relatedshops = related.filter((items: any) => items._id != this.id);

      //     }
      //   },
      //   error: (error) => {
      //     console.error(error.message);

      //   },
      // });

    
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

    return `${this._apiService.baseUrl}/details/${formattedShopName}/${this.propertyId}`;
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

  showOtherCharges(charges: any) {
    console.log(charges);
    this.signalState.otherCharges.set(charges)
    this.router.navigate([`/otherCharges`]);
  }

  ngOnDestroy(): void {
    // Clean up subscription to prevent memory leaks
    this.subscription.unsubscribe();
  }
}

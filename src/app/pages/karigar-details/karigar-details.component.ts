import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { karigarItem, karigarListResponse } from 'src/app/Models/karigarList';
import { ShopDetails, ShopDetailsResponse } from 'src/app/Models/shopDetails';
import { SearchShop } from 'src/app/Models/shops';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';

@Component({
  selector: 'app-karigar-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './karigar-details.component.html',
  styleUrl: './karigar-details.component.css'
})
export class KarigarDetailsComponent {
  karigarData: karigarItem[] = [];
  karigarList: karigarItem[] = [];
  id:string = ''
  karigarImages: any;
  shopItems: any[] = [];
  shopCategory: any[] = [];
relatedshops:SearchShop[]=[]
 
  location!: any;
  page: number = 1; // Current page
  pageSize = 20;
  isLoading: boolean = false; // Loading state
  hasMoreData: boolean = true; // To stop further API calls if no more data
  scrollSubscription!: Subscription;
  errorMessage: string | null = '';
  searchKeyword!:string;
  categoryId:any;
  showPopup: boolean = false;
  currentSlide: number = 0;
  allKarigarList:any[]= []

  daysOfWeek = [
    { name: 'M', isOpen: true },
    { name: 'T', isOpen: true },
    { name: 'W', isOpen: true },
    { name: 'T', isOpen: true },
    { name: 'F', isOpen: true },
    { name: 'S', isOpen: false }, // Example: Shop is closed on Saturday
    { name: 'S', isOpen: false }  // Example: Shop is closed on Sunday
  ];
  constructor(private router: Router, private _apiService: ApiService,public locationService: LocationService ,public signalState: SignalStateService , public stateService:StateService ,private activatedRoute: ActivatedRoute,) { }

  ngOnInit(): void {
    // this.shopName = this.activatedRoute.snapshot.paramMap.get('name') || '';
  
    this.requestLocation()

  };
  requestLocation(): void {
    this.errorMessage = null
    this.locationService.getCurrentLocation().then(
      (location) => {
        this.location = location;
        this.activatedRoute.params.subscribe(params => {
          this.id = params['id']; // Automatically decoded

        });
        this.getkarigarData(this.id);
      },
      (error) => {
        this.errorMessage = error;
        console.error('Location Error: ', error);
        // Show modal or overlay asking the user to allow location
        // this.showPermissionModal();
      }
    );
  }

  getkarigarData(id:string) {

    this._apiService.getApi<karigarListResponse>(`user/getservicesDetailsById?id=${id}&lng=${this.location.lng}&lat=${this.location.lat}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
      next: (resp) => {
        const newShops = resp.items || [];
        this.karigarData = newShops;
        if(this.karigarList.length >0){
          this.karigarList = this.allKarigarList.filter(items=> items._id !=id);
        }else{
          this.getRelatedKarigarData(this.karigarData[0].categoryId);

        }
        if(this.karigarData[0].image.length > 0 ){
          this.karigarImages = this.karigarData[0].image
        }

        this.isLoading = false;

      },
      error: (error) => {
        console.error(error.message);
        this.isLoading = false;
      },
    });
  };
  getRelatedKarigarData(id:string) {
    // if (this.isLoading || !this.hasMoreData) return; 
    // this.isLoading = true;

    // const formData = {
    //   location: this.location,
    //   id:this.id
    // };

    this._apiService.getApi<karigarListResponse>(`user/getservicesByCategory?lat=${this.location.lat}&lng=${this.location.lng}&categoryId=${id}&page=${this.page}&pageSize=${this.pageSize}`).subscribe({
      next: (resp) => {
        const newShops = resp.items || [];
        this.allKarigarList = resp.items;
        this.karigarList = newShops.filter(items=> items._id != this.id);
      

    
        // this.getItemsBycategory()
        // this.getShopsBycategory()

        this.isLoading = false;

      },
      error: (error) => {
        console.error(error.message);
        this.isLoading = false;
      },
    });
  };

  openNewShow(shop: any) {
    const formattedShopName = shop.karigar_name
      .toLowerCase()
      .replace(/&/g, 'and') 
      .replace(/[^a-z0-9]+/g, '-') 
      .replace(/^-+|-+$/g, '');
      this.router.navigate(['/service',formattedShopName, shop._id]);
    window.scrollTo(0, 0);
    this.requestLocation()
  }
 

   openImagePopup(index: number): void {
    this.currentSlide = index;
    const modalElement = document.getElementById('imageModal');
    if (modalElement) {
      modalElement.addEventListener('shown.bs.modal', () => {
        // myInput.focus()
      })
     
    }
  }

  closeImagePopup(): void {
    this.showPopup = false;
  }

  onItemsClick(){

  }


  redirectToMap(coordinates: [number, number]): void {
    const [longitude, latitude] = coordinates;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    window.open(googleMapsUrl, '_blank');
  };


  handleBackNavigation(): void {
  
    this.locationService.navigateBack();
  };

  updateSearchClick() {
    this.signalState.searchContext.set(null);
    console.log(this.signalState.searchContext());
    this.router.navigate([`/search`]);
  };


  // getShopsBycategory(){
  //     this._apiService.getApi(`user/getShopsByCategory?categoryId=${this.shopData[0].primaryCategoryId}&lat=${this.location.lat}&lng=${this.location.lng}&page=${1}&pageSize=${20}`).subscribe({
  //       next: (resp: any) => {
        
  //         if(resp){
  //           const related = resp.items;

  //           this.relatedshops = related.filter((items:any)=>items._id !=this.id)
  //         }
  //       },
  //       error: (error) => {
  //         console.error(error.message);
  //         // this.isLoading = false;
  //       },
  //     });
  // };

  shopClick(id:any){
    // this._apiService.setShop(shop)
  
    this.router.navigate([`/details/${id}`]);
  };

  shareOnWhatsApp(): void {
    const shopLink = this.generateShopLink();
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
      `Check out this ${this.karigarData[0].categoryName}: ${shopLink}`
    )}`;
    window.open(whatsappUrl, '_blank');
  };


  generateShopLink(): string {
    const formattedShopName = this.karigarData[0].karigar_name
      .toLowerCase()
      .replace(/&/g, 'and') // Replace '&' with 'and'
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading or trailing hyphens

    return `${this._apiService.baseUrl}/service/${formattedShopName}/${this.karigarData[0]._id}`;
  }

}

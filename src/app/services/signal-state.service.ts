import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SignalStateService {
  shopImagesData = signal<{ shopImages: any[],shopName:string, address: string, phoneNo: number , coordinate:any , currentSlide:number } | null>(null);
  selectedCategoryId = signal<string | null>(null);
  searchContext = signal<{ name: string,keys:string, searchBy: string, type: string , categoryImage:string | null } | null>(null);
otherCharges  = signal<any[]>([])
  constructor() { }

  setSearchContext(name: string,key:string, searchBy: string, type: string , image:string| null) {
    this.searchContext.set(
      { name: name,keys:key, searchBy: searchBy, type: type , categoryImage :image }
    )
  }

  setshopImagesData(shopImage: any[],shopName:string, address: string, phoneNo: number , coordinate:any , currentSlide:number ) {
    this.shopImagesData.set(
      { shopImages: shopImage,shopName:shopName, address: address, phoneNo: phoneNo , coordinate :coordinate , currentSlide:currentSlide }
    )
  }
}

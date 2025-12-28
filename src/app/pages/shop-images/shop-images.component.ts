import { ChangeDetectorRef, Component, computed, ViewChild } from '@angular/core';
import { SwiperComponent, SwiperModule } from 'swiper/angular';
import SwiperCore, { FreeMode, Navigation, Pagination } from 'swiper';
import { Meta, Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';

import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';
import { CommonModule } from '@angular/common';
import { LocationService } from 'src/app/services/location.service';
@Component({
  selector: 'app-shop-images',
  standalone: true,
  imports: [SwiperModule, CommonModule],
  templateUrl: './shop-images.component.html',
  styleUrl: './shop-images.component.css'
})
export class ShopImagesComponent {
  currentSlide: number = 0;
  @ViewChild(SwiperComponent) swiper: SwiperComponent | undefined;
  shopImages: any[] = [];
  shopData = computed(()=>{
   return this.signalState.shopImagesData()
  })

  constructor(  private cdr: ChangeDetectorRef,
      public signalState: SignalStateService, public locationService:LocationService) { }


  ngOnInit(): void {
    if(this.shopData() == undefined || null){
    this.locationService.navigateBack();

    }

  };

  onSwiper(swiper: any) {
    console.log(swiper);
  };

  makeCall(phoneNumber: number): void {
    if (phoneNumber) {
      window.location.href = `tel:${phoneNumber}`;
    } else {
      console.warn('Phone number is not available.');
    }
  };

  redirectToMap(coordinates: [number, number]): void {
    const [longitude, latitude] = coordinates;
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    window.open(googleMapsUrl, '_blank');
  };
}

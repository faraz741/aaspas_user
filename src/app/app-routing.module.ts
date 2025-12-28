import { NgModule } from '@angular/core';
import { provideRouter, RouterModule, Routes, withComponentInputBinding } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { SearchPageComponent } from './pages/search-page/search-page.component';
import { ShopDetailsComponent } from './pages/shop-details/shop-details.component';
import { KarigarDetailsComponent } from './pages/karigar-details/karigar-details.component';
import { KarigarListComponent } from './pages/karigar-list/karigar-list.component';
import { ShopsComponent } from './pages/shops/shopsList.component';

const routes: Routes = [

  {
    path: '',
     loadComponent:()=> import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {path:'search', loadComponent:()=> import('./pages/search-page/search-page.component').then(m => m.SearchPageComponent)},
  {path:'reels', loadComponent:()=> import('./pages/reels-management/reels-management.component').then(m => m.ReelsManagementComponent)},
  { path: 'shops/:searchType/:name/:id',loadComponent:()=> import('./pages/shops/shopsList.component').then(m=> m.ShopsComponent) }, 
  { path: 'shop_listing/:searchType/:name/:id',loadComponent:()=> import('./pages/shop-listings/shop-listings.component').then(m=> m.ShopListingsComponent) }, 
  { path: 'service_listing/:name/:id',loadComponent:()=> import('./pages/service-listing/service-listing.component').then(m=> m.ServiceListingComponent) }, 
  {path:'details/:name/:id',loadComponent:()=> import('./pages/shop-details/shop-details.component').then(m=> m.ShopDetailsComponent) },
  {path:'service/:name/:id',loadComponent:()=> import('./pages/karigar-details/karigar-details.component').then(m=> m.KarigarDetailsComponent)},
  {path:'images',loadComponent:()=> import('./pages/shop-images/shop-images.component').then(m=> m.ShopImagesComponent)},
  {path:'properties/:type/:name/:id',loadComponent:()=> import('./pages/properties-list/properties-list.component').then(m=> m.PropertiesListComponent)},
  {path:'propertyDetails/:id',loadComponent:()=> import('./pages/properties-details/properties-details.component').then(m=> m.PropertiesDetailsComponent)},
  {path:'otherCharges',loadComponent:()=> import('./pages/other-charges/other-charges.component').then(m=> m.OtherChargesComponent)},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, )],
  exports: [RouterModule],
  providers:[provideRouter(routes,withComponentInputBinding())]
})
export class AppRoutingModule { }

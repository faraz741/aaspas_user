// Interface for Location
export interface ShopLocation {
  type: string;
  coordinates: [number, number]; // [longitude, latitude]
}

// Interface for Shop Image
export interface ShopImage {
  key: string;
  url?: string; // url may or may not be available
}

// Interface for Shop Item
export interface ShopDetails {
  _id: string;
  shopName: string;
  shopType: string;
  address: string;
  area: string;
  location: ShopLocation;
  ownerName: string;
  phoneNo: number;
  workingDays: string[];
  openTime: string;
  closeTime: string;
  pincode: number;
  shopNo: number;
  rating: number;
  showPhoneNumber: number;
  verified: number;
  showItemType: number;
  featuredCategories: string[]; // Array of featured category IDs
  featuredItemTypeIds: string[]; // Array of featured item type IDs
  otherCategories: string[]; // Array of other categories
  otherItemTypeIds: string[]; // Array of other item type IDs
  distance: number;
  distanceKm: number;
  shopImages: ShopImage[]; // Array of shop images
}

// Interface for the Response
export interface ShopDetailsResponse {
  success: boolean;
  items: ShopDetails[];
  msg: string;
}
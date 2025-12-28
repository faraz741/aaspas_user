export interface Location {
    type: string;
    coordinates: [number, number];
  }
  
  export interface karigarItem {
    _id: string;
    karigar_name: string;
    image: string;
    description: string;
    area: string;
    pincode: string;
    charges: number;
    categoryId: string;
    phoneNo: number;
    age: number;
    gender: string;
    location: Location;
    distance: number;
    distanceKm: number;
    categoryName:string;
    categoryBgImage:string
  }
  
  export interface karigarListResponse {
    success: boolean;
    items: karigarItem[];
    msg: string;
  }
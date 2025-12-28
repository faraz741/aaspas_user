export interface Image {
    key: string;
    url: string;
}

export interface Location {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
}

export interface Facility {
    facilityId: string;
    name: string;
    image: string;
}

export interface Property {
    _id: string;
    categoryId: string;
    itemId: string;
    title: string;
    actual_price: number;
    visual_price: string;
    description: string;
    totalArea: number;
    pincode: number;
    area: string;
    images: Image[];
    ownerName: string;
    phoneNo: number;
    brokerageType: string;
    facilities: string[]; // Array of facility IDs
    location: Location;
    city: string;
    security_deposit: number | null;
    no_of_months_security: number | null;
    brokerageAmount: string;
    maintenance_amount: number | null;
    facilityDetails: Facility[];
}

export interface propertyDetailsResponse {
    success: boolean;
    items: Property[];
    msg: string;
}
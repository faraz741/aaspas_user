export interface SearchCategory {
    _id: string;
    category_name: string;
    category_image: string;
    click: number;
    itemsCount: number;
    type:string
  }
  
  export interface CategoriesResponse {
    items: SearchCategory[];
  }
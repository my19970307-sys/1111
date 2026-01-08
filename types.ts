
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  status: '有货' | '库存紧缺' | '无货';
  price: number;
  stock: number;
  image: string;
  lastUpdated: string;
}

export type StatusType = '有货' | '库存紧缺' | '无货';

export interface FilterState {
  search: string;
  categories: string[];
  statuses: StatusType[];
  minPrice: string;
  maxPrice: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export const CATEGORIES = [
  'Comida',
  'Roupas',
  'Eletrónica',
  'Beleza',
  'Casa',
  'Serviços',
  'Bebidas',
  'Outros',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const LOCATIONS = [
  'Luanda',
  'Viana',
  'Cazenga',
  'Cacuaco',
  'Talatona',
  'Belas',
] as const;

export type AngolaLocation = (typeof LOCATIONS)[number];

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  ownerId: string;
}

export interface Business {
  id: string;
  businessName: string;
  category: Category;
  whatsapp: string;
  location: AngolaLocation;
  description: string;
  photo: string;
  ownerId: string;
  isSeed?: boolean;
}

export interface Product {
  id: string;
  productName: string;
  price: number;
  photo: string;
  category: Category;
  description: string;
  stock: number;
  businessName: string;
  businessId: string;
  location: AngolaLocation;
  whatsapp: string;
  ownerId: string;
  isSeed?: boolean;
}

export type ActiveTab = 'home' | 'search' | 'publish' | 'account';

export type RouteView =
  | { name: 'tab'; tab: ActiveTab }
  | { name: 'productDetails'; product: Product }
  | { name: 'businessStore'; businessId: string; businessName?: string }
  | { name: 'login' }
  | { name: 'createBusiness'; business?: Business }
  | { name: 'publishProduct'; product?: Product };

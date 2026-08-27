export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  dietaryPreference?: string;
  favoriteCuisine?: string;
  avatar?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  calories: number;
  rating: number;
  isVeg: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  image: string;
  rating: number;
  deliveryTime: number; // in mins
  priceForTwo: number;
  discount: string;
  freeDelivery: boolean;
  menu: MenuItem[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryCoordinate: { x: number; y: number }; // 0 to 100 for visual route tracing
  driverName: string;
  driverPhone: string;
  createdAt: string;
  restaurantId: string;
  restaurantName: string;
  promoCode?: string;
  discountAmount?: number;
  rating?: number;
  feedback?: string;
  cancellationReason?: string;
}

export interface MoodRecommendation {
  dishName: string;
  description: string;
  calories: number;
  prepTime: number;
  dietType: string;
  moodMatchScore: number;
  restaurantId: string;
  restaurantName: string;
  price: number;
}

export interface MoodResult {
  textDescription: string;
  recommendations: MoodRecommendation[];
}

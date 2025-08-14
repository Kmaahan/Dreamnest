export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  phone?: string;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Property {
  id?: number;
  title: string;
  description?: string;
  price: number;
  location: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  property_type: 'house' | 'apartment' | 'condo' | 'townhouse' | 'land' | 'commercial';
  listing_type: 'sale' | 'rent';
  bedrooms?: number;
  bathrooms?: number;
  square_feet?: number;
  year_built?: number;
  images?: string[];
  features?: string[];
  amenities?: string[];
  latitude?: number;
  longitude?: number;
  status?: 'active' | 'pending' | 'sold' | 'rented';
  featured?: boolean;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Inquiry {
  id?: number;
  user_id?: number;
  property_id: number;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status?: 'pending' | 'contacted' | 'viewed' | 'closed';
  created_at?: string;
  updated_at?: string;
}

export interface PropertyFilters {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string;
  listingType?: string;
  bedrooms?: number;
  bathrooms?: number;
  minSquareFeet?: number;
  maxSquareFeet?: number;
  featured?: boolean;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface SearchParams {
  query: string;
  filters: PropertyFilters;
  pagination: PaginationParams;
}

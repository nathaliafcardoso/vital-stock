// API service para comunicação com Django backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface Product {
  id: number;
  name: string;
  category: string;
  quantity: number;
  expiry_date: string;
  created_at: string;
  updated_at: string;
  is_expired: boolean;
  days_until_expiry: number;
}

export interface CreateProductRequest {
  name: string;
  category: string;
  quantity: number;
  expiry_date: string;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Products endpoints
  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>('/products/');
  }

  async getProduct(id: number): Promise<Product> {
    return this.request<Product>(`/products/${id}/`);
  }

  async createProduct(product: CreateProductRequest): Promise<Product> {
    return this.request<Product>('/products/', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: number, product: Partial<CreateProductRequest>): Promise<Product> {
    return this.request<Product>(`/products/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: number): Promise<void> {
    return this.request<void>(`/products/${id}/`, {
      method: 'DELETE',
    });
  }

  // Alerts endpoints
  async getExpiringProducts(days: number = 7): Promise<Product[]> {
    return this.request<Product[]>(`/products/expiring/?days=${days}`);
  }

  async getExpiredProducts(): Promise<Product[]> {
    return this.request<Product[]>('/products/expired/');
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    total_products: number;
    expiring_soon: number;
    expired: number;
    low_stock: number;
  }> {
    return this.request('/dashboard/stats/');
  }
}

export const apiService = new ApiService();
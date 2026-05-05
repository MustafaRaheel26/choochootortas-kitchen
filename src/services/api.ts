/**
 * API Service for Kitchen Dashboard
 * 
 * Handles all backend communication for kitchen staff
 */

// Backend URL
const API_BASE_URL = 'https://choochootortas-backend.onrender.com/api';

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Something went wrong');
  }

  return data;
}

// ==================== ORDER TYPES ====================

export interface OrderItem {
  name: string;
  quantity: number;
  removed?: string[];
  extras?: string[];
  price?: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  status: 'new' | 'preparing' | 'ready' | 'completed';
  orderType: 'eat-in' | 'take-out';
  createdAt: string;
  updatedAt: string;
  totalPrice?: number;
}

// ==================== ORDERS API ====================

// Get all active orders (new, preparing, ready)
export async function fetchActiveOrders(): Promise<Order[]> {
  const response = await apiCall<{ data: Order[] }>('/orders/kitchen/live');
  return response.data;
}

// Get all orders (for admin, kitchen can use too)
export async function fetchAllOrders(): Promise<Order[]> {
  const response = await apiCall<{ data: Order[] }>('/orders');
  return response.data;
}

// Update order status
export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
  const response = await apiCall<{ data: Order }>(`/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  return response.data;
}
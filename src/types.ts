/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed';

export type OrderType = 'eat-in' | 'takeout';

export interface OrderItem {
  name: string;
  quantity: number;
  removed?: string[];
  extras?: string[];
}

export interface Order {
  id: string;
  items: OrderItem[];
  status: OrderStatus;
  orderType: OrderType;
  createdAt: number; // timestamp
}

export interface Notification {
  id: string;
  orderId: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}

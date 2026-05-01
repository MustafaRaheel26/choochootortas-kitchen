/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order } from './types';

export const COLORS = {
  bg: '#0b0b0b',
  card: '#1a1a1a',
  accent: '#D72323', // Editorial Red
  text: '#ffffff',
  secondaryText: '#a1a1aa',
  border: '#2d2d2d',
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'order_001',
    items: [
      {
        name: 'Torta Chicken',
        quantity: 2,
        removed: ['Onions'],
        extras: ['Extra Cheese'],
      },
      {
        name: 'Coca Cola',
        quantity: 2,
      },
    ],
    status: 'new',
    orderType: 'eat-in',
    createdAt: Date.now() - 5 * 60000, // 5 mins ago
  },
  {
    id: 'order_002',
    items: [
      {
        name: 'Beef Burrito',
        quantity: 1,
        extras: ['Sour Cream', 'Jalapenos'],
      },
    ],
    status: 'preparing',
    orderType: 'takeout',
    createdAt: Date.now() - 12 * 60000,
  },
  {
    id: 'order_003',
    items: [
      {
        name: 'Fish Tacos (3pc)',
        quantity: 1,
        removed: ['Cilantro'],
      },
    ],
    status: 'ready',
    orderType: 'eat-in',
    createdAt: Date.now() - 20 * 60000,
  },
];

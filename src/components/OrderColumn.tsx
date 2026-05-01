/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import OrderCard from './OrderCard';
import { Order, OrderStatus } from '../types';

interface OrderColumnProps {
  title: string;
  count: number;
  orders: Order[];
  onStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  newOrderId?: string | null;
}

export default function OrderColumn({ title, count, orders, onStatusChange, newOrderId }: OrderColumnProps) {
  return (
    <div className="flex flex-col h-full bg-[#1a1a1a]/50 rounded-lg border border-[#2d2d2d] overflow-hidden">
      {/* Column Header */}
      <div className="p-4 flex justify-between items-center bg-zinc-900/50 rounded-t-lg border-b border-zinc-800">
        <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">
          {title}
        </h2>
        <span className="bg-zinc-800 text-zinc-400 text-xs px-2 py-0.5 rounded-full font-mono">
          {count.toString().padStart(2, '0')}
        </span>
      </div>

      {/* Cards Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#0b0b0b]">
        {orders.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 pointer-events-none select-none">
            <div className="w-16 h-1 bg-zinc-800 rounded-full mb-4"></div>
            <p className="text-sm font-mono uppercase tracking-[0.3em] font-bold">LANE EMPTY</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {orders.map((order) => (
              <OrderCard 
                key={order.id} 
                order={order} 
                onStatusChange={onStatusChange}
                isNew={order.id === newOrderId}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 99px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}

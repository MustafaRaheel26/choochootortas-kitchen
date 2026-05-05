/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Clock, User, Package, Check, Play, CheckCheck } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderCardProps {
  order: Order;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  isNew?: boolean;
}

// Helper function to safely calculate time difference
const getTimeDiff = (createdAt: string): string => {
  if (!createdAt) return '0m';
  try {
    const createdDate = new Date(createdAt);
    if (isNaN(createdDate.getTime())) return '0m';
    const diffMinutes = Math.floor((Date.now() - createdDate.getTime()) / 60000);
    const minutes = Math.max(0, diffMinutes);
    return `${minutes}m`;
  } catch (error) {
    return '0m';
  }
};

// Extract order number from ID (e.g., "order_001" -> "001")
const getOrderNumber = (orderId: string): string => {
  const match = orderId.match(/order_(\d+)/);
  return match ? match[1] : orderId.split('_')[1] || orderId;
};

export default function OrderCard({ order, onStatusChange, isNew }: OrderCardProps) {
  const timeDiff = getTimeDiff(order.createdAt);
  const orderNumber = getOrderNumber(order.id);

  return (
    <motion.div
      layout
      initial={isNew ? { scale: 0.8, opacity: 0, y: 20 } : false}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      className={`bg-[#1a1a1a] rounded-lg border-l-4 overflow-hidden shadow-lg border-[#2d2d2d] ${
        order.status === 'new' ? 'border-l-[#D72323]' : 
        order.status === 'preparing' ? 'border-l-zinc-500' : 
        'border-l-green-600'
      } ${isNew ? 'pulse-red' : ''}`}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-white/5 bg-zinc-900/20">
        <div className="flex flex-col">
          <span className="text-lg font-mono font-bold tracking-tighter text-white">
            #ORD-{orderNumber}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
              order.orderType === 'eat-in' ? 'bg-white/10 text-white' : 'bg-orange-500/20 text-orange-400'
            }`}>
              {order.orderType === 'eat-in' ? 'EAT IN' : 'TAKE OUT'}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 font-mono text-[10px] text-zinc-500 font-bold uppercase tracking-widest text-right">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeDiff}
          </div>
          <span>{order.status === 'ready' ? 'READY' : ''}</span>
        </div>
      </div>

      {/* Items List */}
      <div className="p-4 space-y-3">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex flex-col border-b border-white/5 pb-2 last:border-0 last:pb-0">
            <div className="flex justify-between items-baseline">
              <span className="text-white font-bold text-sm uppercase">
                {item.name}
              </span>
              <span className="text-lg font-black text-[#D72323] ml-1">x{item.quantity}</span>
            </div>
            
            {/* Customizations */}
            {(item.removed?.length || item.extras?.length) ? (
              <ul className="mt-1 text-[11px] text-zinc-400 pl-2 space-y-0.5 font-medium">
                {item.removed?.map((r, i) => (
                  <li key={i} className="text-red-400/80 uppercase">- No {r}</li>
                ))}
                {item.extras?.map((e, i) => (
                  <li key={i} className="text-green-500 uppercase">+ {e}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="p-4 pt-0 flex justify-end">
        {order.status === 'new' && (
          <button
            onClick={() => onStatusChange(order.id, 'preparing')}
            className="w-full py-2.5 rounded bg-[#D72323] hover:brightness-110 text-white text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Accept Order
          </button>
        )}

        {order.status === 'preparing' && (
          <button
            onClick={() => onStatusChange(order.id, 'ready')}
            className="w-full py-2.5 rounded bg-white text-black hover:bg-zinc-200 text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Mark Ready
          </button>
        )}

        {order.status === 'ready' && (
          <button
            onClick={() => onStatusChange(order.id, 'completed')}
            className="w-full py-2.5 rounded bg-green-600 hover:bg-green-700 text-white text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Complete
          </button>
        )}
      </div>
    </motion.div>
  );
}
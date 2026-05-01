/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef } from 'react';
import { PlusCircle, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import TopBar from './components/TopBar';
import OrderColumn from './components/OrderColumn';
import { Order, OrderStatus, Notification } from './types';
import { INITIAL_ORDERS } from './constants';

export default function App() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [newOrderId, setNewOrderId] = useState<string | null>(null);
  const [newOrderNotifications, setNewOrderNotifications] = useState<Order[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<Notification[]>([]);
  const [toasts, setToasts] = useState<{id: string, message: string}[]>([]);
  
  const addSystemNotification = useCallback((message: string, orderId: string = 'sys') => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      orderId,
      message,
      timestamp: Date.now(),
      isRead: false
    };
    setSystemNotifications(prev => [newNotif, ...prev].slice(0, 30));
  }, []);

  const markNotificationAsRead = (id: string) => {
    setSystemNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const clearNotifications = () => setSystemNotifications([]);
  
  // Beep sound function
  const playBeep = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (err) {
      console.warn('Audio play failed:', err);
    }
  }, []);

  const addToast = (message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    if (newStatus === 'completed') {
      const order = orders.find(o => o.id === orderId);
      setOrders(prev => prev.filter(o => o.id !== orderId));
      if (order) {
        const orderNum = order.id.split('_')[1];
        addToast(`Order #${orderNum} completed`);
        addSystemNotification(`Order #${orderNum} has been completed.`, orderId);
      }
    } else {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      const orderNum = orderId.split('_')[1];
      addSystemNotification(`Order #${orderNum} is now ${newStatus.toUpperCase()}.`, orderId);
    }
  };

  const simulateNewOrder = () => {
    const nextIdNum = Math.floor(Math.random() * 9000) + 1000;
    const nextId = `order_${nextIdNum}`;
    
    const menuItems = [
      { name: 'Torta Beef', extras: ['Extra Cheese'], removed: [] },
      { name: 'Quesadilla Grande', removed: ['Onions'], extras: ['Guacamole'] },
      { name: 'Al Pastor Tacos', extras: ['Pineapple'], removed: ['Cilantro'] },
      { name: 'Horchata', extras: ['Large'], removed: [] },
      { name: 'Torta Milanesa', extras: ['Extra Mayo'], removed: ['Jalapeños'] },
      { name: 'Carnitas Burrito', extras: ['Extra Salsa'], removed: ['Rice'] }
    ];
    
    const randomItems = Array.from({ length: Math.floor(Math.random() * 2) + 1 }, () => {
        const item = menuItems[Math.floor(Math.random() * menuItems.length)];
        return {
            name: item.name,
            quantity: Math.floor(Math.random() * 3) + 1,
            extras: Math.random() > 0.5 ? item.extras : undefined,
            removed: Math.random() > 0.3 ? item.removed : undefined
        };
    });
    
    const newOrder: Order = {
      id: nextId,
      items: randomItems,
      status: 'new',
      orderType: Math.random() > 0.5 ? 'eat-in' : 'takeout',
      createdAt: Date.now()
    };

    // Show Notification Card
    setNewOrderNotifications(prev => [...prev, newOrder]);
    playBeep();
    addSystemNotification(`Incoming NEW ORDER #${nextIdNum}`, nextId);

    // After 4 seconds, remove notification and add to column
    setTimeout(() => {
      setNewOrderNotifications(prev => prev.filter(o => o.id !== nextId));
      setOrders(prev => [newOrder, ...prev]);
      setNewOrderId(nextId);
      
      // Remove card highlight after 5 seconds
      setTimeout(() => {
        setNewOrderId(null);
      }, 5000);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex flex-col selection:bg-[#D72323] selection:text-white font-sans antialiased overflow-hidden">
      <TopBar 
        notifications={systemNotifications}
        onMarkRead={markNotificationAsRead}
        onClear={clearNotifications}
      />

      <main className="flex-1 p-6 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        <OrderColumn 
          title="New Orders" 
          count={orders.filter(o => o.status === 'new').length}
          orders={orders.filter(o => o.status === 'new')}
          onStatusChange={handleStatusChange}
          newOrderId={newOrderId}
        />
        <OrderColumn 
          title="Preparing" 
          count={orders.filter(o => o.status === 'preparing').length}
          orders={orders.filter(o => o.status === 'preparing')}
          onStatusChange={handleStatusChange}
        />
        <OrderColumn 
          title="Ready for Pickup" 
          count={orders.filter(o => o.status === 'ready').length}
          orders={orders.filter(o => o.status === 'ready')}
          onStatusChange={handleStatusChange}
        />
      </main>

      {/* Floating Simulate Button */}
      <button 
        onClick={simulateNewOrder}
        className="fixed bottom-8 right-8 flex items-center gap-2 px-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full font-bold shadow-2xl border border-zinc-700 transition-all active:scale-95 group z-40"
      >
        <PlusCircle className="w-5 h-5 text-[#D72323] group-hover:scale-110 transition-transform" />
        SIMULATE ORDER
      </button>

      {/* New Order Notifications (Top-Middle Stacking) */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 flex flex-col gap-3 z-[100] pointer-events-none w-full max-w-md items-center">
        <AnimatePresence>
          {newOrderNotifications.map(order => (
            <motion.div
              key={order.id}
              initial={{ y: -100, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.95 }}
              className="bg-[#1a1a1a] border-l-8 border-[#D72323] p-6 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-full pointer-events-auto ring-1 ring-white/10"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="bg-[#D72323] text-white text-xs font-black px-2 py-1 rounded uppercase tracking-tighter animate-pulse">NEW ORDER</span>
                  <span className="text-xl font-mono font-black text-white">#{order.id.split('_')[1]}</span>
                </div>
                <span className="text-xs font-mono text-zinc-500 uppercase font-bold tracking-widest">{order.orderType}</span>
              </div>
              <div className="space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="text-lg font-bold text-white flex justify-between border-b border-white/5 pb-1">
                    <span className="uppercase">{item.name}</span>
                    <span className="text-[#D72323] font-black">x{item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-center">
                <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.4em]">Incoming to station</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Completion Toasts */}
      <div className="fixed bottom-8 left-8 flex flex-col gap-2 z-50">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              className="bg-zinc-900 border border-[#D72323] text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3 font-bold"
            >
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes pulse-red {
          0% { box-shadow: 0 0 0 0 rgba(215, 35, 35, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(215, 35, 35, 0); }
          100% { box-shadow: 0 0 0 0 rgba(215, 35, 35, 0); }
        }
        .pulse-red {
          animation: pulse-red 2s infinite;
        }
      `}</style>
    </div>
  );
}

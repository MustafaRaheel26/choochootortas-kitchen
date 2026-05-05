/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import TopBar from './components/TopBar';
import OrderColumn from './components/OrderColumn';
import { Order, OrderStatus, Notification } from './types';
import { fetchActiveOrders, updateOrderStatus } from './services/api';

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [newOrderId, setNewOrderId] = useState<string | null>(null);
  const [newOrderNotifications, setNewOrderNotifications] = useState<Order[]>([]);
  const [systemNotifications, setSystemNotifications] = useState<Notification[]>([]);
  const [toasts, setToasts] = useState<{id: string, message: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [isAudioInitialized, setIsAudioInitialized] = useState(false);

  // Initialize Audio Context on first user interaction
  const initAudio = useCallback(() => {
    if (isAudioInitialized) return;
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      setAudioContext(ctx);
      setIsAudioInitialized(true);
      console.log('✅ Audio system ready');
    } catch (err) {
      console.warn('Web Audio API not supported:', err);
    }
  }, [isAudioInitialized]);

  // Listen for first user click to initialize audio
  useEffect(() => {
    const handleFirstClick = () => {
      initAudio();
      document.removeEventListener('click', handleFirstClick);
      document.removeEventListener('touchstart', handleFirstClick);
    };
    
    document.addEventListener('click', handleFirstClick);
    document.addEventListener('touchstart', handleFirstClick);
    
    return () => {
      document.removeEventListener('click', handleFirstClick);
      document.removeEventListener('touchstart', handleFirstClick);
    };
  }, [initAudio]);

  // Play sound for NEW ORDER (3 loud beeps)
  const playNewOrderSound = useCallback(() => {
    if (!soundEnabled) return;
    
    if (audioContext && audioContext.state !== 'closed') {
      try {
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }
        
        const now = audioContext.currentTime;
        
        // First beep: 880Hz (A5)
        const osc1 = audioContext.createOscillator();
        const gain1 = audioContext.createGain();
        osc1.connect(gain1);
        gain1.connect(audioContext.destination);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(880, now);
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.4, now + 0.01);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc1.start(now);
        osc1.stop(now + 0.25);
        
        // Second beep: 1046.5Hz (C6)
        setTimeout(() => {
          if (audioContext.state === 'suspended') audioContext.resume();
          const osc2 = audioContext.createOscillator();
          const gain2 = audioContext.createGain();
          osc2.connect(gain2);
          gain2.connect(audioContext.destination);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(1046.5, audioContext.currentTime);
          gain2.gain.setValueAtTime(0, audioContext.currentTime);
          gain2.gain.linearRampToValueAtTime(0.4, audioContext.currentTime + 0.01);
          gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
          osc2.start();
          osc2.stop(audioContext.currentTime + 0.25);
        }, 200);
        
        // Third beep: 1318.52Hz (E6)
        setTimeout(() => {
          if (audioContext.state === 'suspended') audioContext.resume();
          const osc3 = audioContext.createOscillator();
          const gain3 = audioContext.createGain();
          osc3.connect(gain3);
          gain3.connect(audioContext.destination);
          osc3.type = 'sine';
          osc3.frequency.setValueAtTime(1318.52, audioContext.currentTime);
          gain3.gain.setValueAtTime(0, audioContext.currentTime);
          gain3.gain.linearRampToValueAtTime(0.35, audioContext.currentTime + 0.01);
          gain3.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
          osc3.start();
          osc3.stop(audioContext.currentTime + 0.2);
        }, 400);
        
      } catch (err) {
        console.warn('New order sound failed:', err);
      }
    }
  }, [audioContext, soundEnabled]);

  // Play sound for STATUS CHANGE (1 soft beep - confirmation)
  const playStatusChangeSound = useCallback(() => {
    if (!soundEnabled) return;
    
    if (audioContext && audioContext.state !== 'closed') {
      try {
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }
        
        const now = audioContext.currentTime;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(640, now); // Lower pitch, softer
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.25, now + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        
      } catch (err) {
        console.warn('Status change sound failed:', err);
      }
    }
  }, [audioContext, soundEnabled]);

  // Play sound for ORDER COMPLETED (2 rising beeps - satisfying)
  const playOrderCompletedSound = useCallback(() => {
    if (!soundEnabled) return;
    
    if (audioContext && audioContext.state !== 'closed') {
      try {
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }
        
        const now = audioContext.currentTime;
        
        // First beep: 523.25Hz (C5)
        const osc1 = audioContext.createOscillator();
        const gain1 = audioContext.createGain();
        osc1.connect(gain1);
        gain1.connect(audioContext.destination);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.3, now + 0.01);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc1.start(now);
        osc1.stop(now + 0.2);
        
        // Second beep: 783.99Hz (G5) - higher
        setTimeout(() => {
          if (audioContext.state === 'suspended') audioContext.resume();
          const osc2 = audioContext.createOscillator();
          const gain2 = audioContext.createGain();
          osc2.connect(gain2);
          gain2.connect(audioContext.destination);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(783.99, audioContext.currentTime);
          gain2.gain.setValueAtTime(0, audioContext.currentTime);
          gain2.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
          gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
          osc2.start();
          osc2.stop(audioContext.currentTime + 0.2);
        }, 150);
        
      } catch (err) {
        console.warn('Order completed sound failed:', err);
      }
    }
  }, [audioContext, soundEnabled]);

  // Fetch orders from backend
  const loadOrders = useCallback(async () => {
    try {
      const activeOrders = await fetchActiveOrders();
      setOrders(activeOrders);
      setError(null);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Poll for new orders every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadOrders();
    }, 3000);
    return () => clearInterval(interval);
  }, [loadOrders]);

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

  const addToast = (message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const oldStatus = orders.find(o => o.id === orderId)?.status;
      
      await updateOrderStatus(orderId, newStatus);
      
      if (newStatus === 'completed') {
        const orderNum = orderId.split('_')[1];
        addToast(`✅ Order #${orderNum} completed!`);
        addSystemNotification(`Order #${orderNum} has been completed.`, orderId);
        setOrders(prev => prev.filter(o => o.id !== orderId));
        // Play completion sound
        playOrderCompletedSound();
      } else {
        const orderNum = orderId.split('_')[1];
        const statusLabel = newStatus === 'preparing' ? 'PREPARING' : 'READY FOR PICKUP';
        addSystemNotification(`Order #${orderNum} is now ${statusLabel}.`, orderId);
        await loadOrders();
        // Play status change sound (soft beep)
        playStatusChangeSound();
        addToast(`Order #${orderNum} moved to ${statusLabel}`);
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
      addToast(`Failed to update order status`);
    }
  };

  // Check for new orders and play sound
  const previousOrderIds = useRef<string[]>([]);

  useEffect(() => {
    const currentIds = orders.map(o => o.id);
    const prevIds = previousOrderIds.current;
    
    // Find new orders
    const newIds = currentIds.filter(id => !prevIds.includes(id));
    
    if (newIds.length > 0) {
      const newOrders = orders.filter(o => newIds.includes(o.id));
      setNewOrderNotifications(prev => [...newOrders, ...prev]);
      
      // Play LOUD sound for new orders!
      playNewOrderSound();
      
      newOrders.forEach(order => {
        const orderNum = order.id.split('_')[1];
        addSystemNotification(`🔔 INCOMING NEW ORDER #${orderNum}`, order.id);
        addToast(`🔔 NEW ORDER #${orderNum} received!`);
      });
      
      // Remove notification after 5 seconds
      setTimeout(() => {
        setNewOrderNotifications(prev => prev.filter(o => !newIds.includes(o.id)));
      }, 5000);
    }
    
    previousOrderIds.current = currentIds;
  }, [orders, playNewOrderSound, addSystemNotification, addToast]);

  // Toggle sound on/off
  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    addToast(soundEnabled ? '🔇 Sound disabled' : '🔔 Sound enabled');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D72323] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Connecting to kitchen server...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center">
        <div className="text-center bg-[#1a1a1a] p-8 rounded-2xl border border-red-500/20">
          <p className="text-red-500 mb-4">{error}</p>
          <button 
            onClick={() => { setLoading(true); loadOrders().finally(() => setLoading(false)); }}
            className="px-6 py-3 bg-[#D72323] rounded-lg text-white font-bold cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex flex-col selection:bg-[#D72323] selection:text-white font-sans antialiased overflow-hidden">
      <TopBar 
        notifications={systemNotifications}
        onMarkRead={markNotificationAsRead}
        onClear={clearNotifications}
      />

      {/* Sound Control Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={toggleSound}
          className="w-14 h-14 bg-[#1a1a1a] border border-[#D72323] rounded-full flex items-center justify-center shadow-2xl hover:bg-[#D72323] hover:scale-110 transition-all duration-200 cursor-pointer group"
          title={soundEnabled ? 'Disable sound' : 'Enable sound'}
        >
          {soundEnabled ? (
            <Volume2 className="w-6 h-6 text-[#D72323] group-hover:text-white transition-colors" />
          ) : (
            <VolumeX className="w-6 h-6 text-zinc-500 group-hover:text-white transition-colors" />
          )}
        </button>
      </div>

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

      {/* New Order Toast Notifications */}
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
                  <div className="w-3 h-3 bg-[#D72323] rounded-full animate-pulse" />
                  <span className="bg-[#D72323] text-white text-xs font-black px-2 py-1 rounded uppercase tracking-tighter">NEW ORDER</span>
                  <span className="text-xl font-mono font-black text-white">#{order.id.split('_')[1]}</span>
                </div>
                <span className="text-xs font-mono text-zinc-500 uppercase font-bold tracking-widest">
                  {order.orderType === 'eat-in' ? 'EAT IN' : 'TAKE OUT'}
                </span>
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
                <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.4em] animate-pulse">
                  🔔 NEW ORDER ARRIVED 🔔
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Toast Notifications for all events */}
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
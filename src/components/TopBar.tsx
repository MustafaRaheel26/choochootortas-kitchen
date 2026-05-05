import React, { useState, useEffect } from 'react';
import { Clock, ChefHat, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Notification } from '../types';

interface TopBarProps {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onClear: () => void;
}

export default function TopBar({ notifications, onMarkRead, onClear }: TopBarProps) {
  const [time, setTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="h-20 bg-[#0b0b0b] border-b border-white/10 px-8 flex items-center justify-between sticky top-0 z-50">
      {/* Logo Section with Actual Logo Image */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg overflow-hidden shadow-lg border border-white/10 bg-zinc-800">
          <img 
            src="/assets/logo.jpg"
            alt="Choo Choo Tortas" 
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-widest text-white leading-none">CHOO CHOO <span className="text-[#D72323]">TORTAS</span></h1>
          <p className="text-[10px] text-zinc-500 font-mono tracking-[0.3em] uppercase mt-1">Live Kitchen Station</p>
        </div>
      </div>

      {/* Center - Active Indicator */}
      <div className="hidden lg:flex items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">Kitchen Active</span>
        </div>
      </div>

      {/* Right Section - Clock & Bell */}
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-end">
          <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">STATION TIME</p>
          <div className="flex items-center gap-2 text-2xl font-mono font-bold text-white leading-none">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>

        {/* Notification Bell */}
        <div className="relative ml-4">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="h-12 w-12 rounded-full border border-zinc-800 hover:bg-zinc-800 transition-colors relative flex items-center justify-center group"
          >
            <Bell className={`w-6 h-6 transition-colors ${unreadCount > 0 ? 'text-[#D72323]' : 'text-zinc-400'}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-[#D72323] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border-2 border-[#0b0b0b]">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-4 w-80 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] overflow-hidden z-[60]"
              >
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-zinc-900/50">
                  <h3 className="font-bold text-sm uppercase tracking-widest text-white">Recent Alerts</h3>
                  {notifications.length > 0 && (
                    <button onClick={onClear} className="text-[10px] text-[#D72323] font-bold uppercase hover:underline">Clear</button>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-zinc-500 text-xs italic">
                      No recent alerts
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-4 border-b border-white/5 transition-colors hover:bg-white/[0.02] cursor-pointer ${!notif.isRead ? 'bg-[#D72323]/5' : ''}`}
                        onClick={() => onMarkRead(notif.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${notif.isRead ? 'bg-zinc-700' : 'bg-[#D72323]'}`} />
                          <div className="flex-1">
                            <p className="text-xs text-white leading-relaxed">{notif.message}</p>
                            <p className="text-[9px] text-zinc-500 font-mono mt-1 uppercase tracking-tighter">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
    </header>
  );
}
import { useState, useEffect } from 'react';
import { Cpu, Bell, User, ChevronDown, Wifi, WifiOff } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function Header() {
  const [dateTime, setDateTime] = useState(new Date());
  const { notifications, socketConnected, liveHardwareSource } = useDashboard();

  useEffect(() => {
    const id = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const formatted = dateTime.toLocaleString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short',
    day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });

  return (
    <header className="sticky top-0 z-50 border-b border-[#1e2d42] bg-[#060b14]/95 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 h-14">
        {/* ── Brand ─────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
            <Cpu size={16} className="text-cyan-400" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-white font-bold tracking-widest text-sm">AETHER</span>
            <span className="text-cyan-400/70 text-[10px] tracking-[0.25em] font-mono uppercase">Garments AI</span>
          </div>
          <div className="hidden md:flex items-center ml-4 gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-emerald-400 text-[10px] font-mono tracking-wider">LIVE</span>
          </div>

          {/* Hardware link status pill */}
          <div
            id="hw-link-status"
            className={`hidden md:flex items-center ml-2 gap-1.5 px-2.5 py-1 rounded-full border transition-all duration-500 ${
              socketConnected
                ? 'bg-cyan-500/10 border-cyan-500/25'
                : 'bg-red-500/8 border-red-500/20'
            }`}
            title={socketConnected ? `Hardware bridge online${liveHardwareSource ? ' — ' + liveHardwareSource : ''}` : 'Hardware bridge offline — server not reachable'}
          >
            {socketConnected
              ? <Wifi size={10} className="text-cyan-400" />
              : <WifiOff size={10} className="text-red-400" />
            }
            <span className={`text-[10px] font-mono tracking-wider ${
              socketConnected ? 'text-cyan-400' : 'text-red-400'
            }`}>
              {socketConnected ? 'HW LINK' : 'NO HW'}
            </span>
            {socketConnected && liveHardwareSource && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
            )}
          </div>
        </div>

        {/* ── Center nav tags ───────────────────── */}
        <nav className="hidden lg:flex items-center gap-1">
          {['Overview', 'Agents', 'Machines', 'Analytics', 'Reports'].map((label, i) => (
            <button
              key={label}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all duration-200 ${
                i === 0
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* ── Right cluster ─────────────────────── */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-xs font-mono text-gray-500 tabular-nums">
            {formatted}
          </span>

          {/* Notifications */}
          <button id="notif-btn" className="relative flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all">
            <Bell size={15} />
            {notifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold pulse-dot">
                {notifications > 9 ? '9+' : notifications}
              </span>
            )}
          </button>

          {/* User profile */}
          <button id="user-menu-btn" className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#1e2d42] bg-[#0d1520] hover:border-cyan-500/30 transition-all duration-200">
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30">
              <User size={12} className="text-cyan-400" />
            </div>
            <span className="hidden sm:block text-xs text-gray-300 font-medium">Supervisor</span>
            <ChevronDown size={12} className="text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
}

import { Network, Activity, Video, BrainCircuit } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function AgentGraph() {
  const { rotorDegrading, alertScore } = useDashboard();

  // Logic for color states based on rotor degradation
  const alphaColor = rotorDegrading ? 'text-red-400 border-red-500/50 bg-red-500/10' : 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
  const alphaStroke = rotorDegrading ? '#ef4444' : '#22d3ee';
  const alphaPathClass = rotorDegrading ? 'animate-dash-flow-fast' : 'animate-dash-flow';

  return (
    <div className="rounded-xl border border-[#1e2d42] bg-[#0d1520] p-5 flex flex-col gap-4 h-full card-glow-cyan">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <Network size={15} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Multi-Agent Neural Pathway</h2>
            <span className="text-[10px] text-gray-600 font-mono tracking-wider">SYSTEM TOPOLOGY</span>
          </div>
        </div>
      </div>

      {/* ── Graph Visualization ── */}
      <div className="relative flex-1 min-h-[160px] rounded-lg border border-[#1e2d42] bg-[#060b14]/50 flex items-center justify-center p-4 overflow-hidden">
        {/* SVG Connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minHeight: '160px' }}>
          <defs>
            <linearGradient id="grad-alpha" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={alphaStroke} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="grad-beta" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Path from Alpha (left) to CEO (center) */}
          <path
            d="M 25% 30% Q 50% 30% 50% 60%"
            fill="none"
            stroke="url(#grad-alpha)"
            strokeWidth="2"
            strokeDasharray="6 4"
            className={alphaPathClass}
          />

          {/* Path from Beta (right) to CEO (center) */}
          <path
            d="M 75% 30% Q 50% 30% 50% 60%"
            fill="none"
            stroke="url(#grad-beta)"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="animate-dash-flow"
          />
        </svg>

        <div className="absolute w-full h-full">
          {/* Node: Alpha (Top Left) */}
          <div className="absolute top-[15%] left-[15%] transform -translate-x-1/2 flex flex-col items-center gap-1 z-10">
            <div className={`relative flex items-center justify-center w-10 h-10 rounded-full border ${alphaColor} shadow-lg transition-all duration-300`}>
              <Activity size={18} />
              {rotorDegrading && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 blink-critical shadow-[0_0_8px_#ef4444]" />
              )}
            </div>
            <span className="text-[9px] font-mono text-gray-400 mt-1">Rotor (Alpha)</span>
          </div>

          {/* Node: Beta (Top Right) */}
          <div className="absolute top-[15%] right-[15%] transform translate-x-1/2 flex flex-col items-center gap-1 z-10">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-lg">
              <Video size={18} />
            </div>
            <span className="text-[9px] font-mono text-gray-400 mt-1">CCTV (Beta)</span>
          </div>

          {/* Node: CEO (Bottom Center) */}
          <div className="absolute top-[60%] left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-1 z-10">
            <div className="relative flex items-center justify-center w-14 h-14 rounded-full border border-cyan-500/40 bg-[#0d1520] shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-ping opacity-20"></div>
              <BrainCircuit size={24} className="text-cyan-400" />
            </div>
            <span className="text-[10px] font-mono text-white font-semibold mt-1">CEO Core</span>
          </div>
        </div>
      </div>
    </div>
  );
}

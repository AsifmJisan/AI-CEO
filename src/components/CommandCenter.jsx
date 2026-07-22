import { useState } from 'react';
import { ShieldAlert, Check, Loader2, X } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function CommandCenter() {
  const { pendingOverride, resolveOverride } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAction = (action) => {
    if (action === 'approve') {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          resolveOverride('approve');
        }, 1500);
      }, 1000);
    } else {
      resolveOverride('dismiss');
    }
  };

  return (
    <div className="rounded-xl border border-[#1e2d42] bg-[#0d1520] p-5 flex flex-col gap-4 h-full">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-800 border border-gray-700">
            <ShieldAlert size={15} className="text-gray-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Supervisor Command Center</h2>
            <span className="text-[10px] text-gray-600 font-mono tracking-wider">ACTUATOR FEEDBACK CONTROL</span>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col justify-center">
        {!pendingOverride && !success && (
          <div className="flex flex-col items-center justify-center text-center p-4 border border-dashed border-[#1e2d42] rounded-lg bg-[#060b14]/30 h-full">
            <ShieldAlert size={20} className="text-gray-600 mb-2 opacity-50" />
            <span className="text-[11px] font-mono text-gray-500 uppercase tracking-widest">No Active Overrides</span>
            <span className="text-[10px] text-gray-600 mt-1">Systems operating within automated parameters.</span>
          </div>
        )}

        {pendingOverride && !success && !loading && (
          <div className="flex flex-col gap-3 p-4 rounded-lg border border-amber-500/40 bg-amber-950/20 card-glow-amber animate-pulse-slow">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <ShieldAlert size={16} className="text-amber-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-amber-400 mb-1">CEO RECOMMENDS: Safety Override</h3>
                <p className="text-[11px] text-amber-100/80 font-mono leading-relaxed">
                  Limit Machine 1 to 500 RPM to prevent thermal runaway. Actuator standby.
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => handleAction('approve')}
                className="flex-1 flex justify-center items-center gap-2 py-2 rounded border border-emerald-500/30 bg-emerald-500 hover:bg-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] text-[#060b14] text-xs font-bold transition-all"
              >
                <Check size={14} />
                Approve Override
              </button>
              <button
                onClick={() => handleAction('dismiss')}
                className="flex-1 flex justify-center items-center gap-2 py-2 rounded border border-gray-600 bg-transparent hover:bg-gray-800 text-gray-300 text-xs font-medium transition-all"
              >
                <X size={14} />
                Dismiss
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3 p-4">
            <Loader2 size={24} className="text-cyan-400 animate-spin" />
            <span className="text-xs font-mono text-cyan-400">Transmitting to Actuator...</span>
          </div>
        )}

        {success && (
          <div className="flex flex-col items-center justify-center h-full gap-2 p-4 border border-emerald-500/30 bg-emerald-950/20 rounded-lg card-glow-emerald">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center mb-1">
              <Check size={20} className="text-emerald-400" />
            </div>
            <span className="text-xs font-bold text-emerald-400">Command Sent to Actuator</span>
            <span className="text-[10px] text-emerald-100/60 font-mono">Override engaged successfully.</span>
          </div>
        )}
      </div>
    </div>
  );
}

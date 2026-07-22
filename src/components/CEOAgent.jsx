import { BrainCircuit, AlertTriangle, CheckCircle, Wrench, Zap, Info } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

// ─── Log entry ───────────────────────────────────────────────────────────────
function LogEntry({ entry, index }) {
  const isCritical = entry.type === 'critical';
  const isInfo     = entry.type === 'info';

  return (
    <div
      className="relative pl-8 pb-5 timeline-entry"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Timeline line */}
      <div className="absolute left-3 top-5 bottom-0 w-px bg-gradient-to-b from-[#1e2d42] to-transparent" />

      {/* Timeline dot */}
      <div className={`absolute left-0 top-1 flex items-center justify-center w-6 h-6 rounded-full border ${
        isCritical
          ? 'bg-red-500/15 border-red-500/40 blink-critical'
          : 'bg-emerald-500/10 border-emerald-500/25'
      }`}>
        {isCritical
          ? <AlertTriangle size={11} className="text-red-400" />
          : <CheckCircle size={11} className="text-emerald-400" />
        }
      </div>

      {/* Entry card */}
      <div className={`rounded-lg border p-4 transition-all duration-300 ${
        isCritical
          ? 'border-red-500/20 bg-red-950/20 card-glow-red'
          : 'border-[#1e2d42] bg-[#060b14]/50'
      }`}>
        {/* Top row */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              isCritical
                ? 'text-red-400 border-red-500/30 bg-red-500/8'
                : 'text-emerald-400 border-emerald-500/25 bg-emerald-500/5'
            }`}>
              {isCritical ? '⚠ CRITICAL' : '✓ INFO'}
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Source: {entry.source}</span>
          </div>
          <span className="text-[10px] text-gray-700 font-mono tabular-nums">{entry.ts}</span>
        </div>

        {/* Raw data */}
        <div className="rounded border border-[#1e2d42] bg-[#060b14]/80 px-3 py-2 mb-3">
          <div className="text-[9px] text-gray-700 font-mono uppercase tracking-wider mb-1">Raw Agent Data</div>
          <p className={`text-[11px] font-mono leading-snug ${isCritical ? 'text-red-300' : 'text-gray-400'}`}>
            {entry.rawData}
          </p>
        </div>

        {/* Decision */}
        <div className="mb-2">
          <div className="text-[9px] text-gray-600 uppercase tracking-wider font-mono mb-1 flex items-center gap-1.5">
            <BrainCircuit size={9} className="text-cyan-500" />
            CEO Decision
          </div>
          <p className="text-xs text-white font-medium leading-snug flex items-start gap-2">
            {isCritical && <Wrench size={12} className="text-red-400 mt-0.5 shrink-0" />}
            {!isCritical && <Zap size={12} className="text-emerald-400 mt-0.5 shrink-0" />}
            {entry.decision}
          </p>
        </div>

        {/* Rationale */}
        <div className="rounded border-l-2 border-cyan-500/30 pl-3 py-1 bg-cyan-500/3">
          <div className="text-[9px] text-gray-700 uppercase tracking-wider font-mono mb-0.5 flex items-center gap-1">
            <Info size={8} className="text-cyan-600" />
            CEO Rationale
          </div>
          <p className="text-[10px] text-gray-500 font-mono leading-snug italic">{entry.rationale}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function CEOAgent() {
  const { ceoLog } = useDashboard();

  const critCount = ceoLog.filter(e => e.type === 'critical').length;

  return (
    <div className="rounded-xl border border-[#1e2d42] bg-[#0d1520] p-5 flex flex-col gap-4 card-glow-cyan">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
            <BrainCircuit size={20} className="text-cyan-400" />
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 pulse-dot flex items-center justify-center">
              <span className="text-[6px] font-bold text-[#060b14]">AI</span>
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">AI CEO Agent</h2>
            <p className="text-[10px] text-gray-600 font-mono tracking-wider">DECISION CENTER — AUTONOMOUS</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-[10px] text-gray-600 font-mono uppercase tracking-wider">Decisions Today</div>
            <div className="text-lg font-mono font-bold text-cyan-400">{ceoLog.length}</div>
          </div>
          <div className="w-px h-8 bg-[#1e2d42]" />
          <div className="text-right">
            <div className="text-[10px] text-gray-600 font-mono uppercase tracking-wider">Critical</div>
            <div className={`text-lg font-mono font-bold ${critCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {critCount}
            </div>
          </div>
          <div className="w-px h-8 bg-[#1e2d42]" />
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/8 border border-cyan-500/15">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
            <span className="text-[10px] font-mono text-cyan-500">PROCESSING</span>
          </div>
        </div>
      </div>

      {/* ── Stats bar ── */}
      <div className="flex gap-3">
        {[
          { label: 'Alpha Agent', status: 'LINKED', color: 'text-emerald-400', dot: 'bg-emerald-400' },
          { label: 'Beta Agent',  status: 'LINKED', color: 'text-emerald-400', dot: 'bg-emerald-400' },
          { label: 'Models',      status: 'ACTIVE', color: 'text-cyan-400', dot: 'bg-cyan-400' },
          { label: 'Uptime',      status: '99.98%', color: 'text-gray-400', dot: null },
        ].map(item => (
          <div key={item.label} className="flex-1 flex flex-col items-center gap-1 py-2 rounded-lg bg-[#060b14]/50 border border-[#1e2d42]">
            {item.dot && <span className={`w-1.5 h-1.5 rounded-full ${item.dot} pulse-dot`} />}
            <span className={`text-[10px] font-mono font-semibold ${item.color}`}>{item.status}</span>
            <span className="text-[9px] text-gray-700 font-mono">{item.label}</span>
          </div>
        ))}
      </div>

      {/* ── Log ── */}
      <div className="flex flex-col">
        <div className="text-[10px] text-gray-700 font-mono uppercase tracking-widest mb-3 flex items-center gap-2">
          <div className="flex-1 h-px bg-[#1e2d42]" />
          <span>Decision Log — Chronological</span>
          <div className="flex-1 h-px bg-[#1e2d42]" />
        </div>
        <div className="max-h-[420px] overflow-y-auto pr-1">
          {ceoLog.map((entry, i) => (
            <LogEntry key={entry.id} entry={entry} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

import { Cog, AlertTriangle, CheckCircle, TrendingDown } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { useDashboard } from '../context/DashboardContext';

// ─── Donut ring ───────────────────────────────────────────────────────────────
function DonutRing({ score, color }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const colorMap = {
    green: ['#10b981', '#064e3b'],
    amber: ['#f59e0b', '#451a03'],
    red: ['#ef4444', '#450a0a'],
  };
  const [stroke, bg] = colorMap[color] ?? colorMap.green;

  return (
    <svg width="90" height="90" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r={r} fill="none" stroke={bg} strokeWidth="6" />
      <circle
        cx="45" cy="45" r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="6"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        strokeDashoffset={circ * 0.25}
        style={{ filter: `drop-shadow(0 0 6px ${stroke}88)`, transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="45" y="42" textAnchor="middle" fill={stroke} fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
        {score.toFixed(1)}%
      </text>
      <text x="45" y="56" textAnchor="middle" fill="#6b7280" fontSize="8" fontFamily="Inter">
        HEALTH
      </text>
    </svg>
  );
}

// ─── Custom chart tooltip ─────────────────────────────────────────────────────
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d1520] border border-[#1e2d42] rounded-lg px-3 py-2 text-xs font-mono">
      <span className="text-gray-500">RPM: </span>
      <span className="text-cyan-400 font-bold">{payload[0].value}</span>
    </div>
  );
}

// ─── Agent Log ────────────────────────────────────────────────────────────────
function AgentLog({ logs, degrading }) {
  return (
    <div className="flex flex-col gap-0 max-h-48 overflow-y-auto pr-1">
      {logs.map((entry, i) => (
        <div
          key={entry.id}
          className="flex gap-2 py-1.5 border-b border-[#1e2d42]/50 last:border-0 timeline-entry"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <span className="text-[10px] font-mono text-gray-600 shrink-0 tabular-nums pt-0.5">{entry.ts}</span>
          <span className={`text-[11px] font-mono leading-snug ${
            entry.msg.includes('CRITICAL') ? 'text-red-400' :
            entry.msg.includes('DEGRADING') ? 'text-amber-400' :
            entry.msg.includes('RESTORED') ? 'text-emerald-400' :
            'text-gray-400'
          }`}>
            {entry.msg}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function RotorMonitor() {
  const { rpmHistory, currentRpm, rotorDegrading, rotorHealthScore, alphaLogs } = useDashboard();

  const rpmStatus =
    currentRpm >= 1100 ? 'healthy' :
    currentRpm >= 750  ? 'warn'    : 'critical';

  const lineColor =
    rpmStatus === 'healthy' ? '#10b981' :
    rpmStatus === 'warn'    ? '#f59e0b' : '#ef4444';

  const rpmTextColor =
    rpmStatus === 'healthy' ? 'text-emerald-400 glow-emerald' :
    rpmStatus === 'warn'    ? 'text-amber-400' :
    'text-red-400 glow-red blink-critical';

  const ringColor =
    rpmStatus === 'healthy' ? 'green' :
    rpmStatus === 'warn'    ? 'amber' : 'red';

  const headerGlow =
    rpmStatus === 'healthy' ? 'border-[#1e2d42] bg-[#0d1520]' :
    rpmStatus === 'warn'    ? 'card-glow-amber border-amber-400/20 bg-[#0d1520]' :
    'card-glow-red border-red-500/25 bg-[#0d1520]';

  return (
    <div className={`rounded-xl border p-5 flex flex-col gap-4 transition-all duration-500 ${headerGlow}`}>
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-colors duration-500 ${
            rpmStatus === 'healthy' ? 'bg-emerald-500/10 border-emerald-500/20' :
            rpmStatus === 'warn'    ? 'bg-amber-400/10 border-amber-400/20' :
            'bg-red-500/10 border-red-500/30'
          }`}>
            <Cog size={16} className={
              rpmStatus === 'healthy' ? 'text-emerald-400' :
              rpmStatus === 'warn'    ? 'text-amber-400' :
              'text-red-400'
            } />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Machine 1 Rotor Performance</h2>
            <span className="text-[10px] text-gray-600 font-mono tracking-wider">AGENT ALPHA — ACTIVE</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rotorDegrading && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 blink-critical">
              <AlertTriangle size={11} className="text-red-400" />
              <span className="text-red-400 text-[10px] font-mono font-semibold tracking-wider">WEAR DEGRADATION DETECTED</span>
            </div>
          )}
          {!rotorDegrading && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle size={11} className="text-emerald-400" />
              <span className="text-emerald-400 text-[10px] font-mono tracking-wider">NOMINAL</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="flex gap-4">
        {/* Chart area */}
        <div className="flex-1 min-w-0">
          {/* RPM stats row */}
          <div className="flex items-center gap-6 mb-3">
            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider mb-0.5">Current RPM</div>
              <div className={`text-3xl font-mono font-bold tabular-nums transition-all duration-300 ${rpmTextColor}`}>
                {currentRpm.toLocaleString()}
              </div>
            </div>
            <div className="w-px h-10 bg-[#1e2d42]" />
            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider mb-0.5">Target RPM</div>
              <div className="text-3xl font-mono font-bold text-gray-600 tabular-nums">1,200</div>
            </div>
            <div className="w-px h-10 bg-[#1e2d42]" />
            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider mb-0.5">Delta</div>
              <div className={`text-xl font-mono font-bold tabular-nums flex items-center gap-1 ${
                currentRpm >= 1180 ? 'text-emerald-400' :
                currentRpm >= 1000 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {currentRpm >= 1200 ? '+' : ''}{(currentRpm - 1200).toLocaleString()}
                <TrendingDown size={14} className={currentRpm < 1200 && rotorDegrading ? 'text-red-400' : 'text-gray-700'} />
              </div>
            </div>
          </div>

          {/* Line chart */}
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rpmHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rpmLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={lineColor} stopOpacity={0.7} />
                    <stop offset="100%" stopColor={lineColor} stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e2d42" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="t" tick={false} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[0, 1400]}
                  tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  tickCount={5}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={1200} stroke="#1e2d42" strokeDasharray="4 4" label={{ value: 'Target', fill: '#4b5563', fontSize: 9 }} />
                <ReferenceLine y={1100} stroke="#f59e0b22" strokeDasharray="3 3" />
                <ReferenceLine y={750} stroke="#ef444422" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="rpm"
                  stroke={`url(#rpmLine)`}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: lineColor, strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between text-[9px] text-gray-700 font-mono mt-1">
            <span>← 40 readings ago</span>
            <span className="text-gray-600">Y-AXIS: RPM</span>
            <span>NOW →</span>
          </div>
        </div>

        {/* Right panel: donut + logs */}
        <div className="flex flex-col gap-4 w-36 shrink-0">
          <div className="flex flex-col items-center gap-1">
            <DonutRing score={rotorHealthScore} color={ringColor} />
            <span className="text-[9px] text-gray-600 font-mono uppercase tracking-widest">Rotor Health</span>
          </div>

          <div className="flex flex-col gap-1">
            {[
              { label: 'Vibration', val: 'Nominal', ok: true },
              { label: 'Thermal', val: '+1.2°C', ok: true },
              { label: 'Bearing', val: rotorDegrading ? 'WARN' : 'Pass', ok: !rotorDegrading },
            ].map(row => (
              <div key={row.label} className="flex justify-between items-center text-[10px] py-1 border-b border-[#1e2d42]/40">
                <span className="text-gray-600">{row.label}</span>
                <span className={row.ok ? 'text-emerald-400 font-mono' : 'text-amber-400 font-mono'}>{row.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Agent log ── */}
      <div className="rounded-lg border border-[#1e2d42] bg-[#060b14]/60 p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
          <span className="text-[10px] font-mono text-gray-600 tracking-widest uppercase">Alpha Agent Feed</span>
        </div>
        <AgentLog logs={alphaLogs} degrading={rotorDegrading} />
      </div>
    </div>
  );
}

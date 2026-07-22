import { Video, PowerOff, Users, Lightbulb, LightbulbOff, Timer } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

// ─── Zone map visual ──────────────────────────────────────────────────────────
function FloorMap({ zones }) {
  const mapZones = [
    { id: 1, label: 'Stitching', x: 4, y: 4, w: 44, h: 36 },
    { id: 2, label: 'Cutting', x: 52, y: 4, w: 44, h: 36 },
    { id: 3, label: 'Restroom', x: 4, y: 44, w: 22, h: 24 },
    { id: 4, label: 'Packaging', x: 30, y: 44, w: 34, h: 24 },
    { id: 5, label: 'QC', x: 68, y: 44, w: 28, h: 24 },
  ];

  return (
    <svg viewBox="0 0 100 72" className="w-full" style={{ maxHeight: '130px' }}>
      {/* Factory outline */}
      <rect x="2" y="2" width="96" height="68" rx="2" fill="none" stroke="#1e2d42" strokeWidth="0.5" />

      {mapZones.map(z => {
        const zone = zones.find(zone => zone.id === z.id);
        const occupied = zone?.occupied;
        const lights = zone?.lights;

        return (
          <g key={z.id}>
            <rect
              x={z.x} y={z.y} width={z.w} height={z.h} rx="1.5"
              fill={occupied ? 'rgba(16,185,129,0.15)' : 'rgba(30,45,66,0.3)'}
              stroke={occupied ? 'rgba(16,185,129,0.4)' : '#1e2d42'}
              strokeWidth="0.5"
              style={{ transition: 'fill 0.5s ease, stroke 0.5s ease' }}
            />
            {lights && (
              <rect
                x={z.x + 1} y={z.y + 1} width={z.w - 2} height={3} rx="0.5"
                fill="rgba(251,191,36,0.3)"
              />
            )}
            <text
              x={z.x + z.w / 2} y={z.y + z.h / 2 - 3}
              textAnchor="middle" fill={occupied ? '#10b981' : '#4b5563'}
              fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="600"
            >
              {z.label}
            </text>
            <text
              x={z.x + z.w / 2} y={z.y + z.h / 2 + 5}
              textAnchor="middle" fill={occupied ? '#10b98199' : '#374151'}
              fontSize="4" fontFamily="Inter"
            >
              {occupied ? `${zone.count} workers` : 'EMPTY'}
            </text>
          </g>
        );
      })}

      {/* Camera icons approximated */}
      {[[8, 8], [88, 8], [8, 62], [88, 62]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2" fill="#0ea5e9" opacity="0.6" />
      ))}
    </svg>
  );
}

// ─── Zone row ─────────────────────────────────────────────────────────────────
function ZoneRow({ zone, showAction }) {
  return (
    <div className={`flex items-center gap-3 py-2 px-3 rounded-lg border transition-all duration-500 ${
      !zone.occupied && zone.lights === false
        ? 'border-[#1e2d42]/50 bg-[#060b14]/40'
        : zone.occupied
        ? 'border-emerald-500/15 bg-emerald-900/8'
        : 'border-amber-400/15 bg-amber-900/5'
    }`}>
      <div className={`w-2 h-2 rounded-full shrink-0 ${
        zone.occupied ? 'bg-emerald-400 pulse-dot' : 'bg-gray-600'
      }`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-300">{zone.name}</span>
          <span className={`text-[10px] font-mono font-semibold ${
            zone.occupied ? 'text-emerald-400' : 'text-gray-600'
          }`}>
            {zone.occupied ? 'OCCUPIED' : 'EMPTY'}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <div className="flex items-center gap-1">
            {zone.lights
              ? <Lightbulb size={9} className="text-amber-400" />
              : <LightbulbOff size={9} className="text-gray-700" />
            }
            <span className={`text-[9px] font-mono ${zone.lights ? 'text-amber-400' : 'text-gray-700'}`}>
              Lights {zone.lights ? 'ON' : 'OFF'}
            </span>
          </div>
          {zone.occupied && (
            <>
              <span className="text-[#1e2d42]">│</span>
              <div className="flex items-center gap-1">
                <Users size={9} className="text-gray-500" />
                <span className="text-[9px] font-mono text-gray-500">{zone.count} workers</span>
              </div>
            </>
          )}
          {!zone.occupied && zone.emptyMinutes > 0 && (
            <>
              <span className="text-[#1e2d42]">│</span>
              <div className="flex items-center gap-1">
                <Timer size={9} className="text-gray-600" />
                <span className="text-[9px] font-mono text-gray-600">{zone.emptyMinutes}m idle</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function CCTVAgent() {
  const { zones, zone1Evacuating, zone1Countdown } = useDashboard();

  // Find zones that had auto-shutoff
  const actionZones = zones.filter(z => !z.occupied && !z.lights && z.emptyMinutes >= 10);

  return (
    <div className="rounded-xl border border-[#1e2d42] bg-[#0d1520] p-5 flex flex-col gap-4 h-full card-glow-cyan">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <Video size={15} className="text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Area 3 Occupancy & Power</h2>
            <span className="text-[10px] text-gray-600 font-mono tracking-wider">AGENT BETA — ACTIVE</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-cyan-500/8 border border-cyan-500/15">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
          <span className="text-[10px] font-mono text-cyan-500">5 CAMS</span>
        </div>
      </div>

      {/* ── Floor map ── */}
      <div className="rounded-lg border border-[#1e2d42] bg-[#060b14]/50 p-2">
        <div className="text-[9px] text-gray-700 font-mono uppercase tracking-widest mb-1.5 px-1">Factory Floor Plan</div>
        <FloorMap zones={zones} />
      </div>

      {/* ── Zone list ── */}
      <div className="flex flex-col gap-1.5">
        {zones.slice(0, 3).map(z => (
          <ZoneRow key={z.id} zone={z} />
        ))}
      </div>

      {/* ── Action log ── */}
      {actionZones.length > 0 && (
        <div className="rounded-lg border border-[#1e2d42] bg-[#060b14]/60 p-3 flex flex-col gap-2">
          <div className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">Beta Agent Actions</div>
          {actionZones.map(z => (
            <div key={z.id} className="flex items-start gap-2 float-up">
              <PowerOff size={12} className="text-cyan-400 mt-0.5 shrink-0" />
              <span className="text-[11px] font-mono text-cyan-300 leading-snug">
                Beta Agent turned OFF <span className="text-white">{z.name}</span> lights after{' '}
                <span className="text-amber-400">{z.emptyMinutes}m idle</span>. Saved ~0.3 kWh.
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Zone 1 evacuation countdown ── */}
      {zone1Evacuating && zones.find(z => z.id === 1)?.lights === true && (
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 flex items-center gap-3">
          <Timer size={14} className="text-amber-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[11px] text-amber-400 font-mono font-semibold">Zone 1 Evacuation Detected</div>
            <div className="text-[10px] text-gray-500 font-mono">
              Auto-shutoff in <span className="text-amber-400 font-bold">{zone1Countdown}s</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

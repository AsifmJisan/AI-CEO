import { Activity, Zap, Wrench, HeartPulse, TrendingUp, TrendingDown } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

function KpiCard({ id, icon: Icon, title, value, unit, subtitle, color, glow, children, badge }) {
  return (
    <div
      id={id}
      className={`relative overflow-hidden rounded-xl border bg-[#0d1520] p-5 flex flex-col gap-3 transition-all duration-500 ${
        glow === 'red' ? 'card-glow-red border-red-500/20' :
        glow === 'amber' ? 'card-glow-amber border-amber-400/20' :
        glow === 'cyan' ? 'card-glow-cyan border-cyan-500/15' :
        'border-[#1e2d42]'
      }`}
    >
      {/* bg hex pattern */}
      <div className="absolute inset-0 hex-bg opacity-30 pointer-events-none" />

      <div className="flex items-center justify-between relative">
        <div className="flex items-center gap-2">
          <div className={`flex items-center justify-center w-7 h-7 rounded-lg ${
            glow === 'red' ? 'bg-red-500/10 border border-red-500/20' :
            glow === 'amber' ? 'bg-amber-400/10 border border-amber-400/20' :
            'bg-cyan-500/10 border border-cyan-500/20'
          }`}>
            <Icon size={14} className={
              glow === 'red' ? 'text-red-400' :
              glow === 'amber' ? 'text-amber-400' :
              'text-cyan-400'
            } />
          </div>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">{title}</span>
        </div>
        {badge && (
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badge.style}`}>
            {badge.label}
          </span>
        )}
      </div>

      <div className="relative flex items-end gap-2">
        <span className={`font-mono font-bold leading-none tabular-nums ${color} ${
          unit === '%' && parseFloat(value) > 90 ? 'glow-cyan' : ''
        }`} style={{ fontSize: '2.75rem' }}>
          {value}
        </span>
        {unit && <span className="text-gray-500 text-lg font-mono mb-1">{unit}</span>}
      </div>

      <p className="text-[11px] text-gray-500 relative">{subtitle}</p>

      {children && <div className="relative">{children}</div>}
    </div>
  );
}

function ProgressBar({ value, max, color }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="mt-1">
      <div className="flex justify-between text-[10px] text-gray-600 mb-1.5">
        <span>Progress to Daily Goal</span>
        <span className="font-mono">{value}/{max} kWh</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-gray-800/80 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function KpiStrip() {
  const { factoryEfficiency, energySaved, maintenanceTickets, alertScore } = useDashboard();

  const alertColor =
    alertScore >= 70 ? 'text-red-400' :
    alertScore >= 40 ? 'text-amber-400' :
    'text-emerald-400';
  const alertGlow =
    alertScore >= 70 ? 'red' :
    alertScore >= 40 ? 'amber' :
    'cyan';

  const effGlow = factoryEfficiency < 85 ? 'red' : factoryEfficiency < 92 ? 'amber' : 'cyan';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Card 1 — Factory Efficiency */}
      <KpiCard
        id="kpi-efficiency"
        icon={Activity}
        title="Factory Efficiency"
        value={factoryEfficiency.toFixed(1)}
        unit="%"
        subtitle={factoryEfficiency >= 92 ? 'All Systems Operational' : factoryEfficiency >= 85 ? 'Minor Degradation Detected' : 'CRITICAL — Performance Impacted'}
        color={factoryEfficiency >= 92 ? 'text-cyan-400 glow-cyan' : factoryEfficiency >= 85 ? 'text-amber-400' : 'text-red-400 blink-critical'}
        glow={effGlow}
        badge={{ label: factoryEfficiency >= 92 ? '↑ OPTIMAL' : '↓ DEGRADED', style: factoryEfficiency >= 92 ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-amber-400/30 text-amber-400 bg-amber-400/5' }}
      />

      {/* Card 2 — Energy Saved */}
      <KpiCard
        id="kpi-energy"
        icon={Zap}
        title="Energy Saved Today"
        value={energySaved.toFixed(1)}
        unit="kWh"
        subtitle="Automated power management active"
        color="text-emerald-400 glow-emerald"
        glow="cyan"
        badge={{ label: 'BETA AGENT', style: 'border-cyan-500/20 text-cyan-500 bg-cyan-500/5' }}
      >
        <ProgressBar value={energySaved} max={30} color="bg-gradient-to-r from-emerald-600 to-emerald-400" />
      </KpiCard>

      {/* Card 3 — Maintenance Tickets */}
      <KpiCard
        id="kpi-maintenance"
        icon={Wrench}
        title="Active Maintenance"
        value={maintenanceTickets}
        unit=""
        subtitle={maintenanceTickets <= 2 ? 'Low Priority — Scheduled Review' : 'CRITICAL Tickets Pending'}
        color={maintenanceTickets <= 2 ? 'text-amber-400' : 'text-red-400 blink-critical'}
        glow={maintenanceTickets <= 2 ? 'amber' : 'red'}
        badge={{ label: maintenanceTickets <= 2 ? 'LOW PRI' : 'CRITICAL', style: maintenanceTickets <= 2 ? 'border-amber-400/30 text-amber-400 bg-amber-400/5' : 'border-red-500/30 text-red-400 bg-red-500/5 blink-critical' }}
      />

      {/* Card 4 — Predictive Alert Score */}
      <KpiCard
        id="kpi-alert-score"
        icon={HeartPulse}
        title="Predictive Alert Score"
        value={alertScore}
        unit="/100"
        subtitle={
          alertScore < 30 ? 'Hardware health nominal' :
          alertScore < 60 ? 'Moderate risk — monitor closely' :
          'HIGH RISK — Immediate attention required'
        }
        color={alertColor}
        glow={alertGlow}
        badge={{
          label: alertScore < 30 ? '● HEALTHY' : alertScore < 60 ? '◐ WARNING' : '● CRITICAL',
          style: alertScore < 30
            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5'
            : alertScore < 60
            ? 'border-amber-400/30 text-amber-400 bg-amber-400/5'
            : 'border-red-500/30 text-red-400 bg-red-500/5 blink-critical'
        }}
      />
    </div>
  );
}

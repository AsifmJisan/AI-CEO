import { Zap, RotateCcw, UserMinus, RefreshCw, FlaskConical, Wifi, WifiOff, SendHorizonal } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

function SimButton({ id, onClick, variant, icon: Icon, label, sublabel, disabled }) {
  const base = 'group relative flex flex-col gap-1.5 items-start w-full rounded-xl border px-4 py-3.5 text-left transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden';

  const styles = {
    red: `${base} border-red-800/60 bg-red-950/20 hover:border-red-500/60 hover:bg-red-950/40 hover:card-glow-red`,
    green: `${base} border-emerald-800/50 bg-emerald-950/15 hover:border-emerald-500/50 hover:bg-emerald-950/30`,
    cyan: `${base} border-cyan-700/40 bg-cyan-950/10 hover:border-cyan-500/50 hover:bg-cyan-950/20 hover:card-glow-cyan`,
    gray: `${base} border-[#1e2d42] bg-[#060b14]/50 hover:border-gray-600/50 hover:bg-[#111827]/50`,
  };

  return (
    <button id={id} onClick={onClick} disabled={disabled} className={styles[variant]}>
      {/* Shimmer on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.03) 50%, transparent 60%)' }}
      />
      <div className="flex items-center gap-2.5 relative">
        <div className={`flex items-center justify-center w-7 h-7 rounded-lg border ${
          variant === 'red'   ? 'bg-red-500/15 border-red-500/30' :
          variant === 'green' ? 'bg-emerald-500/10 border-emerald-500/25' :
          variant === 'cyan'  ? 'bg-cyan-500/10 border-cyan-500/20' :
          'bg-gray-700/30 border-gray-700/50'
        }`}>
          <Icon size={14} className={
            variant === 'red'   ? 'text-red-400' :
            variant === 'green' ? 'text-emerald-400' :
            variant === 'cyan'  ? 'text-cyan-400' :
            'text-gray-400'
          } />
        </div>
        <span className={`text-sm font-semibold ${
          variant === 'red'   ? 'text-red-300' :
          variant === 'green' ? 'text-emerald-300' :
          variant === 'cyan'  ? 'text-cyan-300' :
          'text-gray-300'
        }`}>
          {label}
        </span>
      </div>
      {sublabel && (
        <p className="text-[10px] font-mono text-gray-600 relative leading-snug ml-9">{sublabel}</p>
      )}
    </button>
  );
}

export default function SimulatorPanel() {
  const {
    simulateRotorDegradation, simulateZone1Evacuation,
    resetRotor, resetZone1,
    rotorDegrading, zone1Evacuating,
    socketConnected, liveHardwareSource, ingestTelemetry,
  } = useDashboard();

  return (
    <div className="rounded-xl border border-[#1e2d42] bg-[#0d1520] p-5">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20">
          <FlaskConical size={15} className="text-amber-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Scenario Simulator</h3>
          <p className="text-[10px] font-mono text-gray-600 tracking-wider">DEMO CONTROL PANEL — HACKATHON MODE</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-full border border-amber-400/20 bg-amber-400/5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 pulse-dot" />
          <span className="text-[10px] font-mono text-amber-400">DEMO</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Sim 1: Rotor degrade */}
        <SimButton
          id="sim-rotor-degrade"
          icon={Zap}
          variant="red"
          label="Simulate Rotor Degradation"
          sublabel="Triggers RPM decay → Agent Alpha critical alert → CEO logs maintenance ticket"
          onClick={simulateRotorDegradation}
          disabled={rotorDegrading}
        />

        {/* Reset rotor */}
        <SimButton
          id="sim-rotor-reset"
          icon={RefreshCw}
          variant="gray"
          label="Restore Rotor System"
          sublabel="Resets RPM to nominal 1200, clears degradation state"
          onClick={resetRotor}
          disabled={!rotorDegrading}
        />

        {/* Sim 2: Zone 1 evacuation */}
        <SimButton
          id="sim-zone-evac"
          icon={UserMinus}
          variant="green"
          label="Simulate Zone 1 Evacuation"
          sublabel="Marks zone empty → Beta starts 10-second lights-off countdown"
          onClick={simulateZone1Evacuation}
          disabled={zone1Evacuating}
        />

        {/* Reset zone */}
        <SimButton
          id="sim-zone-reset"
          icon={RotateCcw}
          variant="cyan"
          label="Restore Zone 1 Status"
          sublabel="Resets zone to occupied with lights ON"
          onClick={resetZone1}
          disabled={!zone1Evacuating}
        />
      </div>

      {/* ── Status indicators ── */}
      <div className="flex gap-3 mt-3 flex-wrap items-center">
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span className={`w-1.5 h-1.5 rounded-full ${rotorDegrading ? 'bg-red-400 blink-critical' : 'bg-gray-700'}`} />
          <span className={rotorDegrading ? 'text-red-400' : 'text-gray-700'}>
            Rotor: {rotorDegrading ? 'DEGRADING' : 'NOMINAL'}
          </span>
        </div>
        <span className="text-gray-800">|</span>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span className={`w-1.5 h-1.5 rounded-full ${zone1Evacuating ? 'bg-amber-400 pulse-dot' : 'bg-gray-700'}`} />
          <span className={zone1Evacuating ? 'text-amber-400' : 'text-gray-700'}>
            Zone 1: {zone1Evacuating ? 'EVACUATING' : 'OCCUPIED'}
          </span>
        </div>
        <span className="text-gray-800">|</span>
        {/* Socket status */}
        <div className="flex items-center gap-2 text-[10px] font-mono">
          {socketConnected
            ? <Wifi size={10} className="text-cyan-400" />
            : <WifiOff size={10} className="text-red-400" />
          }
          <span className={socketConnected ? 'text-cyan-400' : 'text-gray-700'}>
            Socket.io: {socketConnected ? 'CONNECTED' : 'OFFLINE'}
          </span>
          {socketConnected && liveHardwareSource && (
            <span className="text-gray-700">— {liveHardwareSource}</span>
          )}
        </div>
      </div>

      {/* ── Hardware telemetry test panel ── */}
      <div className="mt-4 rounded-lg border border-[#1e2d42] bg-[#060b14]/60 p-4">
        <div className="flex items-center gap-2 mb-3">
          {socketConnected
            ? <Wifi size={12} className="text-cyan-400" />
            : <WifiOff size={12} className="text-red-400" />
          }
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500">
            Hardware Telemetry Bridge
          </span>
          <div className={`ml-auto px-2 py-0.5 rounded-full border text-[9px] font-mono ${
            socketConnected
              ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5'
              : 'border-red-500/20 text-red-400 bg-red-500/5'
          }`}>
            ws://localhost:5001
          </div>
        </div>

        {socketConnected ? (
          <div className="space-y-2">
            <p className="text-[11px] text-gray-500 font-mono">
              Bridge online. Physical hardware can POST to{' '}
              <code className="text-cyan-400 bg-cyan-500/8 px-1 rounded">POST /api/telemetry</code>{' '}
              or emit via <code className="text-cyan-400 bg-cyan-500/8 px-1 rounded">ws event: telemetry</code>.
            </p>
            <div className="flex flex-wrap gap-2">
              {/* Test: healthy payload */}
              <button
                id="hw-test-healthy"
                onClick={() => ingestTelemetry({
                  agent_id: 'agent_alpha_rotor_01',
                  timestamp: new Date().toISOString(),
                  metrics: { current_rpm: 1198, target_rpm: 1200, vibration_amplitude: 0.04, temperature_celsius: 61.2 },
                  status: 'healthy',
                  health_score_pct: 97.8,
                  raw_data_summary: 'RPM 1198 — Nominal. Vibration within spec. Temp 61.2°C.',
                })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/5 text-emerald-400 text-[10px] font-mono hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all"
              >
                <SendHorizonal size={10} />
                Inject: Healthy Payload
              </button>
              {/* Test: critical payload */}
              <button
                id="hw-test-critical"
                onClick={() => ingestTelemetry({
                  agent_id: 'agent_alpha_rotor_01',
                  timestamp: new Date().toISOString(),
                  metrics: { current_rpm: 430, target_rpm: 1200, vibration_amplitude: 2.87, temperature_celsius: 94.6 },
                  status: 'critical_degrade',
                  health_score_pct: 29.4,
                  raw_data_summary: 'CRITICAL: RPM 430, vibration 2.87 mm/s, temp 94.6°C — imminent failure.',
                })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/25 bg-red-500/5 text-red-400 text-[10px] font-mono hover:border-red-500/50 hover:bg-red-500/10 transition-all"
              >
                <SendHorizonal size={10} />
                Inject: Critical Payload
              </button>
              {/* Test: Beta agent */}
              <button
                id="hw-test-beta"
                onClick={() => ingestTelemetry({
                  agent_id: 'agent_beta_cctv_01',
                  timestamp: new Date().toISOString(),
                  metrics: { current_rpm: 0, target_rpm: 0, vibration_amplitude: 0, temperature_celsius: 22.1 },
                  status: 'healthy',
                  health_score_pct: 100,
                  raw_data_summary: 'Zone 2 — 6 workers present. Lights ON. Energy nominal.',
                })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/25 bg-cyan-500/5 text-cyan-400 text-[10px] font-mono hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all"
              >
                <SendHorizonal size={10} />
                Inject: Beta Payload
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#1e2d42] bg-[#060b14]/80 px-4 py-3">
            <p className="text-[11px] text-gray-600 font-mono">
              Server offline. Start the telemetry bridge:{' '}
              <code className="text-amber-400 bg-amber-400/8 px-1 rounded">npm run server</code>
            </p>
            <p className="text-[10px] text-gray-700 font-mono mt-1">
              Then POST telemetry to <code className="text-gray-500">http://localhost:5001/api/telemetry</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

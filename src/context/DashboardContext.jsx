import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '../hooks/useSocket';

// ─── Initial Data ────────────────────────────────────────────────────────────

const NORMAL_RPM = 1200;
const WARN_RPM = 1000;
const CRIT_RPM = 700;

function generateRpmHistory(base = 1200, count = 40) {
  return Array.from({ length: count }, (_, i) => ({
    t: i,
    rpm: base + Math.round((Math.random() - 0.5) * 30),
  }));
}

const INITIAL_ZONES = [
  { id: 1, name: 'Stitching Floor', occupied: true, lights: true, count: 14, emptyMinutes: 0 },
  { id: 2, name: 'Cutting Area', occupied: true, lights: true, count: 6, emptyMinutes: 0 },
  { id: 3, name: 'Restroom Area', occupied: false, lights: false, count: 0, emptyMinutes: 10 },
  { id: 4, name: 'Packaging Bay', occupied: true, lights: true, count: 9, emptyMinutes: 0 },
  { id: 5, name: 'Quality Control', occupied: false, lights: false, count: 0, emptyMinutes: 17 },
];

function makeTimestamp() {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

const INITIAL_CEO_LOG = [
  {
    id: 'ceo-init-2',
    ts: '09:14:07',
    type: 'info',
    source: 'CCTV Energy (Beta)',
    rawData: 'Zones 3 & 5 empty for >15 min. Cumulative Energy Saved: 2.1 kWh.',
    decision: 'No action required — auto power-management logged.',
    rationale: 'Automatic power management optimized. Updated overall Factory Efficiency KPI to reflect 2.1 kWh savings.',
    icon: 'check',
  },
  {
    id: 'ceo-init-1',
    ts: '08:47:33',
    type: 'critical',
    source: 'Rotor Monitor (Alpha)',
    rawData: 'Rotor RPM Dropped to 450. Health Score: 32%. Critical Degrade.',
    decision: 'Dispatched Priority Maintenance Ticket #991. Rerouted garments load to Machines 3 & 4.',
    rationale: 'Predictive failure model (Alpha data) indicates immediate shutdown required to prevent major damage. Load balancing applied to maintain production continuity.',
    icon: 'alert',
  },
];

const INITIAL_ALPHA_LOGS = [
  { id: 'a1', ts: '09:41:02', msg: 'Alpha: Reading Stabilized @ 1200 RPM — Nominal.' },
  { id: 'a2', ts: '09:40:48', msg: 'Alpha: Wear Analysis — Trace Vibration Detected (Nominal).' },
  { id: 'a3', ts: '09:40:15', msg: 'Alpha: FFT Analysis Complete — No Harmonic Anomaly.' },
  { id: 'a4', ts: '09:39:47', msg: 'Alpha: Thermal Delta +1.2°C — Within tolerance.' },
  { id: 'a5', ts: '09:39:01', msg: 'Alpha: Bearing Resonance Check — PASS.' },
];

// ─── Context ─────────────────────────────────────────────────────────────────

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [rpmHistory, setRpmHistory] = useState(generateRpmHistory(NORMAL_RPM));
  const [currentRpm, setCurrentRpm] = useState(NORMAL_RPM);
  const [rotorDegrading, setRotorDegrading] = useState(false);
  const [rotorHealthScore, setRotorHealthScore] = useState(98.2);

  const [zones, setZones] = useState(INITIAL_ZONES);
  const [zone1Evacuating, setZone1Evacuating] = useState(false);
  const [zone1Countdown, setZone1Countdown] = useState(10);

  const [ceoLog, setCeoLog] = useState(INITIAL_CEO_LOG);
  const [alphaLogs, setAlphaLogs] = useState(INITIAL_ALPHA_LOGS);

  const [factoryEfficiency, setFactoryEfficiency] = useState(96.5);
  const [energySaved, setEnergySaved] = useState(14.8);
  const [maintenanceTickets, setMaintenanceTickets] = useState(2);
  const [alertScore, setAlertScore] = useState(14);

  const [notifications, setNotifications] = useState(3);

  // ── Live hardware source label (set when telemetry arrives) ───────────────
  const [liveHardwareSource, setLiveHardwareSource] = useState(null);

  // ── Actuator Override State ──────────────────────────────────────────────
  const [pendingOverride, setPendingOverride] = useState(false);

  const degradeIntervalRef = useRef(null);
  const zone1IntervalRef = useRef(null);
  const liveIntervalRef = useRef(null);
  // Track last appended RPM time-index for hardware telemetry
  const hwTickRef = useRef(40);

  // ── Live hardware telemetry ingestion ────────────────────────────────────
  const ingestTelemetry = useCallback((payload) => {
    if (!payload || !payload.agent_id) return;

    const ts = makeTimestamp();

    // ── Agent Alpha: Rotor telemetry ────────────────────────────────────────
    if (payload.agent_id === 'agent_alpha_rotor_01') {
      const rpm = payload.metrics?.current_rpm ?? NORMAL_RPM;
      const health = payload.metrics != null ? payload.health_score_pct : null;
      const status = payload.status; // 'healthy' | 'warning' | 'critical_degrade'

      // Update RPM display
      setCurrentRpm(rpm);

      // Update health score
      if (health !== null) {
        setRotorHealthScore(parseFloat(health.toFixed(1)));
      }

      // Append to sliding chart window (keep last 20 for hardware mode)
      hwTickRef.current += 1;
      setRpmHistory(prev => {
        const next = { t: hwTickRef.current, rpm };
        return [...prev.slice(-19), next];
      });

      // Update degrading flag
      if (status === 'critical_degrade' || status === 'warning') {
        setRotorDegrading(status === 'critical_degrade');
      } else {
        setRotorDegrading(false);
      }

      // Alpha log feed
      setAlphaLogs(prev => [
        {
          id: `hw-alpha-${Date.now()}`,
          ts,
          msg: `Alpha [HW]: ${payload.raw_data_summary}`,
        },
        ...prev.slice(0, 7),
      ]);

      // Alert score & efficiency impact
      if (status === 'critical_degrade') {
        setAlertScore(prev => Math.min(94, prev + 8));
        setFactoryEfficiency(prev => Math.max(72, parseFloat((prev - 1.5).toFixed(1))));
      } else if (status === 'warning') {
        setAlertScore(prev => Math.min(60, prev + 3));
      } else {
        // Healthy — gently converge alert score back down
        setAlertScore(prev => Math.max(14, prev - 1));
        setFactoryEfficiency(prev => Math.min(99.9, parseFloat((prev + 0.1).toFixed(1))));
      }

      // CEO log — only on critical_degrade
      if (status === 'critical_degrade') {
        setCeoLog(prev => [
          {
            id: `ceo-hw-${Date.now()}`,
            ts,
            type: 'critical',
            source: 'Rotor Monitor (Alpha) — LIVE HW',
            rawData: payload.raw_data_summary,
            decision: `Auto-dispatched Priority Maintenance Ticket. Rerouted production load. RPM=${rpm}, Health=${health?.toFixed(1)}%.`,
            rationale: `Live hardware telemetry from agent ${payload.agent_id} confirms critical degrade at ${payload.timestamp}. Predictive model triggered automatic response.`,
            icon: 'alert',
          },
          ...prev,
        ]);
        setMaintenanceTickets(prev => prev + 1);
        setNotifications(prev => prev + 1);
        setPendingOverride(true);
      }

      setLiveHardwareSource(payload.agent_id);
    }

    // ── Agent Beta: CCTV/Energy telemetry ──────────────────────────────────
    else if (payload.agent_id === 'agent_beta_cctv_01') {
      setAlphaLogs(prev => [
        { id: `hw-beta-${Date.now()}`, ts, msg: `Beta [HW]: ${payload.raw_data_summary}` },
        ...prev.slice(0, 7),
      ]);
      setLiveHardwareSource(payload.agent_id);
    }
  }, []);

  // Wire socket — memoized callback above is stable
  const { connected: socketConnected, emit } = useSocket(ingestTelemetry);

  const resolveOverride = useCallback((action) => {
    setPendingOverride(false);
    const ts = makeTimestamp();

    if (action === 'approve') {
      emit('actuator_command', { action: 'limit_rpm', value: 500, machine: 1 });
      setCeoLog(prev => [{
        id: `ceo-override-${Date.now()}`,
        ts,
        type: 'info',
        source: 'Supervisor Command Center',
        rawData: 'Manual Override: Limit Machine 1 RPM to 500.',
        decision: 'Supervisor Approved Safety Override.',
        rationale: 'Actuator command dispatched via WebSocket.',
        icon: 'check',
      }, ...prev]);
    } else {
      setCeoLog(prev => [{
        id: `ceo-override-${Date.now()}`,
        ts,
        type: 'info',
        source: 'Supervisor Command Center',
        rawData: 'Override Dismissed by Supervisor.',
        decision: 'No action taken.',
        rationale: 'Supervisor opted for manual control or deferred action.',
        icon: 'check',
      }, ...prev]);
    }
  }, [emit]);

  // Live chart tick — gentle fluctuation when healthy and NOT receiving hardware data
  useEffect(() => {
    liveIntervalRef.current = setInterval(() => {
      setRpmHistory(prev => {
        if (rotorDegrading) return prev;
        // If we have live hardware feeding data, skip synthetic ticks
        if (liveHardwareSource === 'agent_alpha_rotor_01') return prev;
        const last = prev[prev.length - 1];
        const next = {
          t: last.t + 1,
          rpm: NORMAL_RPM + Math.round((Math.random() - 0.5) * 25),
        };
        return [...prev.slice(-39), next];
      });
    }, 1200);
    return () => clearInterval(liveIntervalRef.current);
  }, [rotorDegrading, liveHardwareSource]);

  // ── Simulate Rotor Degradation ───────────────────────────────────────────

  const simulateRotorDegradation = useCallback(() => {
    if (rotorDegrading) return;
    setRotorDegrading(true);

    let targetRpm = 450;
    let step = 0;
    const steps = 20;
    const startRpm = currentRpm;

    degradeIntervalRef.current = setInterval(() => {
      step++;
      const progress = step / steps;
      const rpm = Math.round(startRpm + (targetRpm - startRpm) * progress);
      const health = Math.max(32, 98.2 - progress * 66.2);

      setCurrentRpm(rpm);
      setRotorHealthScore(parseFloat(health.toFixed(1)));
      setRpmHistory(prev => {
        const last = prev[prev.length - 1];
        return [...prev.slice(-39), { t: last.t + 1, rpm }];
      });
      setAlphaLogs(prev => {
        const ts = makeTimestamp();
        const log = rpm > 800
          ? { id: `a-deg-${step}`, ts, msg: `Alpha: RPM DEGRADING — ${rpm} RPM. Initiating wear analysis.` }
          : { id: `a-deg-${step}`, ts, msg: `Alpha: CRITICAL — RPM at ${rpm}. Failure imminent. Shutdown recommended.` };
        return [log, ...prev.slice(0, 7)];
      });
      setAlertScore(prev => Math.min(94, prev + 4));
      setFactoryEfficiency(prev => Math.max(72, prev - 1.5));
      setMaintenanceTickets(prev => step === steps ? prev + 1 : prev);

      if (step >= steps) {
        clearInterval(degradeIntervalRef.current);
        const ts = makeTimestamp();
        setCeoLog(prev => [{
          id: `ceo-degrade-${Date.now()}`,
          ts,
          type: 'critical',
          source: 'Rotor Monitor (Alpha)',
          rawData: `Rotor RPM Dropped to ${targetRpm}. Health Score: ${health.toFixed(1)}%. Critical Degrade.`,
          decision: `Dispatched Priority Maintenance Ticket #${992 + prev.length}. Rerouted garments load to Machines 3 & 4.`,
          rationale: 'Predictive failure model (Alpha data) indicates immediate shutdown required to prevent major damage.',
          icon: 'alert',
        }, ...prev]);
        setNotifications(prev => prev + 1);
        setPendingOverride(true);
      }
    }, 300);
  }, [rotorDegrading, currentRpm]);

  // ── Simulate Zone 1 Evacuation ───────────────────────────────────────────

  const simulateZone1Evacuation = useCallback(() => {
    if (zone1Evacuating) return;
    setZone1Evacuating(true);
    setZone1Countdown(10);

    setZones(prev => prev.map(z =>
      z.id === 1 ? { ...z, occupied: false, count: 0, emptyMinutes: 0 } : z
    ));

    const ts = makeTimestamp();
    setAlphaLogs(prev => [
      { id: `beta-evac-${Date.now()}`, ts, msg: `Beta: Zone 1 (Stitching Floor) — EMPTY. Initiating idle countdown.` },
      ...prev.slice(0, 7),
    ]);

    let countdown = 10;
    zone1IntervalRef.current = setInterval(() => {
      countdown--;
      setZone1Countdown(countdown);
      setZones(prev => prev.map(z =>
        z.id === 1 ? { ...z, emptyMinutes: 10 - countdown } : z
      ));

      if (countdown <= 0) {
        clearInterval(zone1IntervalRef.current);
        setZones(prev => prev.map(z =>
          z.id === 1 ? { ...z, lights: false, emptyMinutes: 10 } : z
        ));
        const ts2 = makeTimestamp();
        setEnergySaved(prev => parseFloat((prev + 0.4).toFixed(1)));
        setCeoLog(prev => [{
          id: `ceo-zone1-${Date.now()}`,
          ts: ts2,
          type: 'info',
          source: 'CCTV Energy (Beta)',
          rawData: 'Zone 1 (Stitching Floor) empty for >10 min. Lights were ON.',
          decision: 'Beta Agent automatically turned OFF Zone 1 lights. Saved ~0.4 kWh.',
          rationale: 'Occupancy sensor confirmed zero presence. Energy optimization protocol engaged per standing directive.',
          icon: 'check',
        }, ...prev]);
        setFactoryEfficiency(prev => parseFloat(Math.min(99.9, prev + 0.3).toFixed(1)));
      }
    }, 1000);
  }, [zone1Evacuating]);

  const resetRotor = useCallback(() => {
    clearInterval(degradeIntervalRef.current);
    setRotorDegrading(false);
    setCurrentRpm(NORMAL_RPM);
    setRotorHealthScore(98.2);
    setRpmHistory(generateRpmHistory(NORMAL_RPM));
    setAlertScore(14);
    setFactoryEfficiency(96.5);
    setMaintenanceTickets(2);
    setPendingOverride(false);
    const ts = makeTimestamp();
    setAlphaLogs(prev => [
      { id: `a-reset-${Date.now()}`, ts, msg: `Alpha: System RESTORED — RPM nominal @ 1200. Health 98.2%.` },
      ...prev.slice(0, 6),
    ]);
  }, []);

  const resetZone1 = useCallback(() => {
    clearInterval(zone1IntervalRef.current);
    setZone1Evacuating(false);
    setZone1Countdown(10);
    setZones(INITIAL_ZONES);
  }, []);

  return (
    <DashboardContext.Provider value={{
      rpmHistory, currentRpm, rotorDegrading, rotorHealthScore,
      zones, zone1Evacuating, zone1Countdown,
      ceoLog, alphaLogs,
      factoryEfficiency, energySaved, maintenanceTickets, alertScore,
      notifications, setNotifications,
      simulateRotorDegradation, simulateZone1Evacuation,
      resetRotor, resetZone1,
      // ── WebSocket / live hardware ──
      socketConnected,
      liveHardwareSource,
      ingestTelemetry,
      pendingOverride,
      resolveOverride,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => useContext(DashboardContext);

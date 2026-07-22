import { DashboardProvider } from './context/DashboardContext';
import Header from './components/Header';
import KpiStrip from './components/KpiStrip';
import RotorMonitor from './components/RotorMonitor';
import CCTVAgent from './components/CCTVAgent';
import AgentGraph from './components/AgentGraph';
import CommandCenter from './components/CommandCenter';
import CEOAgent from './components/CEOAgent';
import SimulatorPanel from './components/SimulatorPanel';

export default function App() {
  return (
    <DashboardProvider>
      <div className="min-h-screen flex flex-col" style={{ background: '#060b14' }}>
        {/* ── Navigation ─────────────────────────────────────────────── */}
        <Header />

        {/* ── Main Content ───────────────────────────────────────────── */}
        <main className="flex-1 p-4 md:p-6 flex flex-col gap-5">
          {/* ── Breadcrumb / Section header ── */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Factory Command Center
              </h1>
              <p className="text-xs text-gray-600 font-mono mt-0.5">
                IIoT Dashboard v2.4 — 3 AI Agents Active — All Systems Nominal
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-gray-600">
              <span className="text-gray-800">AETHER</span>
              <span className="text-gray-800">/</span>
              <span className="text-gray-600">Operations</span>
              <span className="text-gray-800">/</span>
              <span className="text-cyan-500">Dashboard</span>
            </div>
          </div>

          {/* ── Row 1: KPI Cards ─────────────────────────────── */}
          <KpiStrip />

          {/* ── Row 2: Monitoring Agents ─────────────────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Rotor Monitor — spans 7/12 */}
            <div className="xl:col-span-7">
              <RotorMonitor />
            </div>

            {/* CCTV Agent — spans 5/12 */}
            <div className="xl:col-span-5">
              <CCTVAgent />
            </div>
          </div>

          {/* ── Row 3: Agent Graph & Actuator Control ────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Neural Pathway Graph — spans 5/12 */}
            <div className="xl:col-span-5">
              <AgentGraph />
            </div>

            {/* Supervisor Command Center — spans 7/12 */}
            <div className="xl:col-span-7">
              <CommandCenter />
            </div>
          </div>

          {/* ── Row 4: CEO Agent ─────────────────────────────── */}
          <CEOAgent />

          {/* ── Row 5: Simulator Panel ───────────────────────── */}
          <SimulatorPanel />

          {/* ── Footer ───────────────────────────────────────── */}
          <footer className="flex items-center justify-between pt-2 pb-1 border-t border-[#1e2d42]/50">
            <span className="text-[10px] font-mono text-gray-800">
              AETHER IIoT Platform v2.4.1 — © 2026 Garments AI Corp.
            </span>
            <div className="flex items-center gap-3 text-[10px] font-mono text-gray-800">
              <span>Alpha Agent: ACTIVE</span>
              <span className="text-[#1e2d42]">│</span>
              <span>Beta Agent: ACTIVE</span>
              <span className="text-[#1e2d42]">│</span>
              <span>CEO Agent: ACTIVE</span>
            </div>
          </footer>
        </main>
      </div>
    </DashboardProvider>
  );
}

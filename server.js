/**
 * AETHER Garments AI — IIoT Telemetry Bridge
 * Express + Socket.io server  |  Port 5001
 *
 * Accepted telemetry payload schema:
 * {
 *   agent_id           : string   — e.g. "agent_alpha_rotor_01" | "agent_beta_cctv_01"
 *   timestamp          : string   — ISO-8601 or any human-readable string
 *   metrics            : {
 *     current_rpm        : number
 *     target_rpm         : number
 *     vibration_amplitude: number
 *     temperature_celsius: number
 *   }
 *   status             : "healthy" | "warning" | "critical_degrade"
 *   health_score_pct   : number   — 0–100
 *   raw_data_summary   : string
 * }
 */

import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import cors from 'cors';

// ─── App setup ───────────────────────────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

const io = new IOServer(httpServer, {
  cors: {
    origin: '*',          // React dev server (any origin in dev)
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// ─── Telemetry validation ────────────────────────────────────────────────────
const VALID_STATUSES = new Set(['healthy', 'warning', 'critical_degrade']);

function validatePayload(body) {
  const errors = [];

  if (!body || typeof body !== 'object') return ['Payload must be a JSON object'];

  if (!body.agent_id || typeof body.agent_id !== 'string')
    errors.push('agent_id must be a non-empty string');

  if (!body.timestamp || typeof body.timestamp !== 'string')
    errors.push('timestamp must be a non-empty string');

  if (!body.metrics || typeof body.metrics !== 'object')
    errors.push('metrics must be an object');
  else {
    const m = body.metrics;
    if (typeof m.current_rpm !== 'number')      errors.push('metrics.current_rpm must be a number');
    if (typeof m.target_rpm !== 'number')       errors.push('metrics.target_rpm must be a number');
    if (typeof m.vibration_amplitude !== 'number') errors.push('metrics.vibration_amplitude must be a number');
    if (typeof m.temperature_celsius !== 'number') errors.push('metrics.temperature_celsius must be a number');
  }

  if (!VALID_STATUSES.has(body.status))
    errors.push(`status must be one of: ${[...VALID_STATUSES].join(', ')}`);

  if (typeof body.health_score_pct !== 'number' || body.health_score_pct < 0 || body.health_score_pct > 100)
    errors.push('health_score_pct must be a number between 0 and 100');

  if (!body.raw_data_summary || typeof body.raw_data_summary !== 'string')
    errors.push('raw_data_summary must be a non-empty string');

  return errors;
}

// ─── In-memory log (last 100 events) ─────────────────────────────────────────
const recentEvents = [];
function logEvent(payload) {
  recentEvents.unshift({ receivedAt: new Date().toISOString(), ...payload });
  if (recentEvents.length > 100) recentEvents.pop();
}

// ─── Broadcast helper ─────────────────────────────────────────────────────────
function broadcastTelemetry(payload) {
  logEvent(payload);
  io.emit('telemetry', payload);
  const connectedClients = io.engine.clientsCount;
  console.log(
    `[${new Date().toISOString()}] BROADCAST → ${connectedClients} client(s) | agent=${payload.agent_id} status=${payload.status} rpm=${payload.metrics?.current_rpm}`
  );
}

// ─── REST endpoint ────────────────────────────────────────────────────────────
app.post('/api/telemetry', (req, res) => {
  const errors = validatePayload(req.body);
  if (errors.length) {
    return res.status(400).json({ ok: false, errors });
  }
  broadcastTelemetry(req.body);
  res.status(200).json({ ok: true, clients_notified: io.engine.clientsCount });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    uptime_s: Math.round(process.uptime()),
    connected_clients: io.engine.clientsCount,
    recent_events: recentEvents.length,
  });
});

// ─── Recent events log ────────────────────────────────────────────────────────
app.get('/api/events', (_req, res) => {
  res.json({ ok: true, count: recentEvents.length, events: recentEvents });
});

// ─── Socket.io connection ─────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[${new Date().toISOString()}] Client CONNECTED  | id=${socket.id} | total=${io.engine.clientsCount}`);

  // Allow hardware devices to push telemetry via WebSocket too (not just POST)
  socket.on('telemetry', (payload) => {
    const errors = validatePayload(payload);
    if (errors.length) {
      socket.emit('telemetry_error', { errors });
      return;
    }
    broadcastTelemetry(payload);
  });

  socket.on('disconnect', (reason) => {
    console.log(`[${new Date().toISOString()}] Client DISCONNECTED | id=${socket.id} | reason=${reason} | remaining=${io.engine.clientsCount}`);
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════════════╗');
  console.log('  ║   AETHER IIoT Telemetry Bridge — ONLINE              ║');
  console.log(`  ║   HTTP  →  http://localhost:${PORT}/api/telemetry       ║`);
  console.log(`  ║   WS    →  ws://localhost:${PORT}/                      ║`);
  console.log('  ╚══════════════════════════════════════════════════════╝');
  console.log('');
});

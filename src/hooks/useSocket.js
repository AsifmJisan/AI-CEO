import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = 'http://localhost:5001';
const RECONNECT_DELAY_MS = 3000;

/**
 * useSocket — connects to the AETHER telemetry bridge via Socket.io.
 *
 * Returns:
 *  - connected  : boolean — current connection state
 *  - lastPayload: object | null — most recently received telemetry payload
 *  - emit       : function(event, data) — send a message to the server
 */
export function useSocket(onTelemetry) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnectionDelay: RECONNECT_DELAY_MS,
      reconnectionAttempts: Infinity,
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      console.log('[Socket] Connected to AETHER telemetry bridge — id:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      setConnected(false);
      console.warn('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      setConnected(false);
      // Silently handle — socket.io will auto-retry
    });

    socket.on('telemetry', (payload) => {
      if (typeof onTelemetry === 'function') {
        onTelemetry(payload);
      }
    });

    socket.on('telemetry_error', ({ errors }) => {
      console.warn('[Socket] Server rejected telemetry payload:', errors);
    });

    return () => {
      socket.disconnect();
    };
  // onTelemetry intentionally not in deps — caller must memoize with useCallback
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = useCallback((event, data) => {
    socketRef.current?.emit(event, data);
  }, []);

  return { connected, emit };
}

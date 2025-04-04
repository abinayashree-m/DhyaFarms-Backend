// test-dashboard-ws.js
import WebSocket from 'ws';

const ws = new WebSocket('ws://localhost:3000/ws/dashboard');

ws.on('open', () => {
  console.log('✅ Connected to dashboard WebSocket');
});

ws.on('message', (data) => {
  console.log('📥 LIVE DATA:', data.toString());
});

ws.on('error', (err) => {
  console.error('❌ WebSocket error:', err.message);
});

ws.on('close', () => {
  console.warn('🔌 WebSocket closed');
});
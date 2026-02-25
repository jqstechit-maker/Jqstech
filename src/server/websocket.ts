import { WebSocketServer } from 'ws';
import { Server } from 'http';

let wss: WebSocketServer;

export const initWebSocketServer = (server: Server) => {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    console.log('Cliente WebSocket conectado');

    ws.on('close', () => {
      console.log('Cliente WebSocket desconectado');
    });

    ws.on('error', (error) => {
        console.error('Erro no WebSocket:', error);
    });
  });

  console.log('Servidor WebSocket inicializado.');
};

export const broadcastLocation = (data: any) => {
  if (!wss) {
    console.error('Servidor WebSocket não inicializado.');
    return;
  }

  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(payload);
    }
  });
};

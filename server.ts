import { createServer } from 'http';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

import { initWebSocketServer } from './src/server/websocket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);
  const PORT = 3000;

  initWebSocketServer(server);

  console.log('Iniciando servidor...');

  app.use(express.json());

  // Health check imediato
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const loadRoutes = async (modulePath: string, routeName: string) => {
    try {
      console.log(`Carregando rota: ${routeName}`);
      const module = await import(modulePath);
      return module.default;
    } catch (err) {
      console.error(`Erro ao carregar rota ${routeName}:`, err);
      return null;
    }
  };

  try {
    const authRoutes = await loadRoutes('./src/server/api/auth/index.ts', 'auth');
    if (authRoutes) app.use('/api/auth', authRoutes);

    const motoristasRoutes = await loadRoutes('./src/server/api/motoristas/index.ts', 'motoristas');
    if (motoristasRoutes) app.use('/api/motoristas', motoristasRoutes);

    const veiculosRoutes = await loadRoutes('./src/server/api/veiculos/index.ts', 'veiculos');
    if (veiculosRoutes) app.use('/api/veiculos', veiculosRoutes);

    const entregasRoutes = await loadRoutes('./src/server/api/entregas/index.ts', 'entregas');
    if (entregasRoutes) app.use('/api/entregas', entregasRoutes);

    const motoristaRoutes = await loadRoutes('./src/server/api/motorista/index.ts', 'motorista');
    if (motoristaRoutes) app.use('/api/motorista', motoristaRoutes);

    const dashboardRoutes = await loadRoutes('./src/server/api/dashboard/index.ts', 'dashboard');
    if (dashboardRoutes) app.use('/api/dashboard', dashboardRoutes);

    const checklistsRoutes = await loadRoutes('./src/server/api/checklists/index.ts', 'checklists');
    if (checklistsRoutes) app.use('/api/checklists', checklistsRoutes);

    const notificationsRoutes = await loadRoutes('./src/server/api/notifications/notifications.routes.ts', 'notifications');
    if (notificationsRoutes) app.use('/api/notifications', notificationsRoutes);

    if (process.env.NODE_ENV !== 'production') {
      console.log('Modo desenvolvimento: Iniciando Vite...');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      console.log('Modo produção: Servindo arquivos estáticos...');
      const distPath = path.join(__dirname, '..', 'client');
      app.use(express.static(distPath));

      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Falha crítica na inicialização:', error);
    // Tenta ouvir na porta mesmo com erro para não travar o preview
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Servidor em modo de recuperação rodando em http://0.0.0.0:${PORT}`);
    });
  }
}

startServer();

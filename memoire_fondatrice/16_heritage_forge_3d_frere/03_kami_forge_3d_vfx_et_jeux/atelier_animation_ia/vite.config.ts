import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

function animationTelemetryPlugin(): Plugin {
  let pendingCommands: any[] = [];
  let latestClientState: any = {
    connected: false,
    currentAnimation: null,
    currentTime: 0,
    isPlaying: false,
    rigType: 'R6',
    timestamp: new Date().toISOString()
  };

  return {
    name: 'animation-telemetry-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Sync animation file
        if (req.url === '/api/sync-animation' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', () => {
            try {
              const statePath = path.resolve(__dirname, 'current_animation_state.json');
              fs.writeFileSync(statePath, body, 'utf-8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, timestamp: new Date().toISOString() }));
            } catch (err: any) {
              res.statusCode = 500;
              res.end(JSON.stringify({ success: false, error: err.message }));
            }
          });
          return;
        }

        // Agent Remote Command Queue (POST to enqueue, GET to consume)
        if (req.url === '/api/agent-command') {
          if (req.method === 'POST') {
            let body = '';
            req.on('data', (chunk) => { body += chunk; });
            req.on('end', () => {
              try {
                const cmd = JSON.parse(body);
                cmd.id = 'cmd-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
                cmd.receivedAt = new Date().toISOString();
                pendingCommands.push(cmd);
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true, commandId: cmd.id, queued: pendingCommands.length }));
              } catch (err: any) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: err.message }));
              }
            });
            return;
          }

          if (req.method === 'GET') {
            const cmds = [...pendingCommands];
            pendingCommands = [];
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ commands: cmds }));
            return;
          }
        }

        // Agent Remote State & Heartbeat
        if (req.url === '/api/agent-status') {
          if (req.method === 'POST') {
            let body = '';
            req.on('data', (chunk) => { body += chunk; });
            req.on('end', () => {
              try {
                const state = JSON.parse(body);
                latestClientState = {
                  ...state,
                  connected: true,
                  updatedAt: new Date().toISOString()
                };
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true }));
              } catch (err: any) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: err.message }));
              }
            });
            return;
          }

          if (req.method === 'GET') {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(latestClientState));
            return;
          }
        }

        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), animationTelemetryPlugin()],
  server: {
    port: 3000,
    open: false,
    host: true,
    proxy: {
      '/ollama': {
        target: 'http://localhost:11434',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ollama/, '')
      }
    }
  }
});

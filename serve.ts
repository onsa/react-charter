import { createServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

const server: ViteDevServer = await createServer({
  plugins: [ react() ],
  configFile: false,
  root: 'demo'
});

await server.listen();
server.printUrls();

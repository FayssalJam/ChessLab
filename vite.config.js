import { defineConfig } from 'vite';

// Sans configuration, le client reste autonome, y compris sous un sous-chemin.
const port = process.env.CHESSLAB_API_PORT;
if (port && (!/^\d+$/.test(port) || +port < 1 || +port > 65535)) throw new Error('CHESSLAB_API_PORT invalide.');
const local = port ? {
  cors: false,
  proxy: { '/v1/': { target: 'http://127.0.0.1:' + port } },
} : {};

export default defineConfig({ base: './', server: local, preview: local });

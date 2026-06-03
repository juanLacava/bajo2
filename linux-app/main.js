import path from 'path';
import { fileURLToPath } from 'url';
import { fork } from 'child_process';
import http from 'http';
import net from 'net';

process.env.ELECTRON_DISABLE_SANDBOX = '1';

const { app, BrowserWindow } = await import('electron');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
let serverProcess;
let backendPort = 3000;

app.commandLine.appendSwitch('no-sandbox');

function findAvailablePort(startPort = 3000) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(findAvailablePort(startPort + 1)));
    server.listen(startPort, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function waitForBackend(port, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(`http://127.0.0.1:${port}`, (response) => {
        response.resume();
        resolve();
      });
      request.on('error', () => {
        if (Date.now() > deadline) {
          reject(new Error(`El backend no respondio en el puerto ${port}`));
          return;
        }
        setTimeout(check, 180);
      });
      request.setTimeout(1200, () => request.destroy());
    };
    check();
  });
}

function createWindow() {
  console.log('Creando ventana principal...');
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#07100e',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  win.setMenuBarVisibility(false);

  console.log(`Intentando cargar URL del servidor (127.0.0.1:${backendPort})...`);
  win.loadURL(`http://127.0.0.1:${backendPort}`).catch(err => {
    console.error('Error cargando URL:', err);
  });

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error(`Fallo la carga: ${errorCode} - ${errorDescription}`);
  });
}

function startBackend(port) {
  // Use the root server.js instead of a local copy to avoid duplication.
  const serverPath = path.join(__dirname, '..', 'server.js');
  serverProcess = fork(serverPath, [], {
    cwd: path.join(__dirname, '..'), // Run from the root directory
    env: {
      ...process.env,
      PORT: String(port),
      ELECTRON_RUN: 'true',
      BAJO_DATA_DIR: app.getPath('userData')
    }
  });

  serverProcess.on('error', (err) => {
    console.error('Error en el proceso del servidor:', err);
  });
}

app.whenReady().then(async () => {
  backendPort = await findAvailablePort();
  startBackend(backendPort);
  await waitForBackend(backendPort).catch((err) => {
    console.error('Error esperando el backend:', err);
  });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (serverProcess) serverProcess.kill();
    app.quit();
  }
});

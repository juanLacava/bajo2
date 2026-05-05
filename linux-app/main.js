import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { fork } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let serverProcess;

function createWindow() {
  console.log('Creando ventana principal...');
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#07100e',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.setMenuBarVisibility(false);

  console.log('Intentando cargar URL del servidor (127.0.0.1:3000)...');
  win.loadURL('http://127.0.0.1:3000').catch(err => {
    console.error('Error cargando URL:', err);
  });

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error(`Fallo la carga: ${errorCode} - ${errorDescription}`);
  });
}

function startBackend() {
  serverProcess = fork(path.join(__dirname, 'server.js'), [], {
    env: { ...process.env, PORT: 3000, ELECTRON_RUN: 'true' }
  });

  serverProcess.on('error', (err) => {
    console.error('Error en el proceso del servidor:', err);
  });
}

app.whenReady().then(() => {
  startBackend();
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

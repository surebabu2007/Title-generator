const { app, BrowserWindow, ipcMain, dialog, globalShortcut, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1a1a1a',
    titleBarStyle: 'hiddenInset',
    vibrancy: 'ultra-dark',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Register keyboard shortcuts
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.meta && input.key === 'e') {
      mainWindow.webContents.send('shortcut', 'export');
      event.preventDefault();
    } else if (input.meta && input.key === 'r' && !input.shift) {
      mainWindow.webContents.send('shortcut', 'reset-camera');
      event.preventDefault();
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// IPC: Get available fonts from fonts/ directory
ipcMain.handle('get-fonts', async () => {
  const fontsDir = path.join(__dirname, 'fonts');
  try {
    const files = fs.readdirSync(fontsDir);
    const fontFiles = files
      .filter(f => /\.(ttf|otf)$/i.test(f))
      .map(f => ({
        name: f.replace(/\.(ttf|otf)$/i, '').replace(/[_-]/g, ' '),
        file: f,
      }));
    return fontFiles;
  } catch {
    return [];
  }
});

// IPC: Save file dialog
ipcMain.handle('save-file', async (event, { buffer, defaultName, format }) => {
  const filters = format === 'png'
    ? [{ name: 'PNG Image', extensions: ['png'] }]
    : [{ name: 'JPEG Image', extensions: ['jpg', 'jpeg'] }];

  const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
    defaultPath: path.join(app.getPath('documents'), 'surAIverse-Exports', defaultName),
    filters,
  });

  if (canceled || !filePath) return { success: false };

  // Ensure directory exists
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(filePath, Buffer.from(buffer));
  return { success: true, filePath };
});

// IPC: Copy image to clipboard
ipcMain.handle('copy-to-clipboard', async (event, { buffer }) => {
  const img = nativeImage.createFromBuffer(Buffer.from(buffer));
  const { clipboard } = require('electron');
  clipboard.writeImage(img);
  return { success: true };
});

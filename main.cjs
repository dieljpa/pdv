const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

let mainWindow;
let config = null;

function loadConfig() {
    try {
        const configPath = path.join(__dirname, '../config/config.json');
        if (fs.existsSync(configPath)) {
            config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        }
    } catch (error) {
        console.error('Erro ao carregar config:', error);
    }
}

function saveConfig(newConfig) {
    try {
        config = newConfig;
        const configPath = path.join(__dirname, '../config/config.json');
        fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2));
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        show: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: true
        },
        title: config?.app?.name || 'HI Automacoes ERP',
        icon: path.join(__dirname, '../assets/icon.png')
    });

    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.focus();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    loadConfig();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers
ipcMain.handle('config-get', async () => config);

ipcMain.handle('config-set', async (event, newConfig) => saveConfig(newConfig));

ipcMain.handle('app-get-path', async (event, name) => {
    try {
        return app.getPath(name);
    } catch (error) {
        return null;
    }
});

ipcMain.handle('app-get-version', async () => app.getVersion());

ipcMain.handle('os-get-info', async () => ({
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    homedir: os.homedir(),
    tmpdir: os.tmpdir()
}));

ipcMain.handle('terminal-generate-id', async () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TERMINAL-${timestamp}-${random}`;
});

ipcMain.handle('app-restart', async () => {
    app.relaunch();
    app.quit();
});

ipcMain.handle('app-quit', async () => {
    app.quit();
});

ipcMain.handle('minimize-window', async () => {
    if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('maximize-window', async () => {
    if (mainWindow) {
        if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
    }
});

ipcMain.handle('close-window', async () => {
    if (mainWindow) mainWindow.close();
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    configGet: () => ipcRenderer.invoke('config-get'),
    configSet: (config) => ipcRenderer.invoke('config-set', config),
    getPath: (name) => ipcRenderer.invoke('app-get-path', name),
    getVersion: () => ipcRenderer.invoke('app-get-version'),
    getOsInfo: () => ipcRenderer.invoke('os-get-info'),
    getTerminalId: () => ipcRenderer.invoke('terminal-generate-id'),
    restart: () => ipcRenderer.invoke('app-restart'),
    quit: () => ipcRenderer.invoke('app-quit'),
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    on: (channel, callback) => {
        ipcRenderer.on(channel, (event, ...args) => callback(...args));
    },
    send: (channel, data) => {
        ipcRenderer.send(channel, data);
    }
});

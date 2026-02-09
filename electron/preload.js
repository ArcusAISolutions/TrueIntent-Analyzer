import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    sayHello: () => console.log('Hello from Electron'),
    scrape: (platform) => ipcRenderer.invoke('scrape', platform),
});

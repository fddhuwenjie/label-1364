"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // 文件操作
    openFile: () => electron_1.ipcRenderer.invoke('open-file'),
    saveFile: (content, defaultName) => electron_1.ipcRenderer.invoke('save-file', { content, defaultName }),
    saveFileDirect: (path, content) => electron_1.ipcRenderer.invoke('save-file-direct', { path, content }),
    exportHTML: (html, defaultName) => electron_1.ipcRenderer.invoke('export-html', { html, defaultName }),
    // 菜单事件监听
    onMenuNew: (callback) => {
        electron_1.ipcRenderer.on('menu-new', callback);
    },
    onMenuSave: (callback) => {
        electron_1.ipcRenderer.on('menu-save', callback);
    },
    onMenuSaveAs: (callback) => {
        electron_1.ipcRenderer.on('menu-save-as', callback);
    },
    onMenuExportHTML: (callback) => {
        electron_1.ipcRenderer.on('menu-export-html', callback);
    },
    onMenuView: (callback) => {
        electron_1.ipcRenderer.on('menu-view', (_event, mode) => callback(mode));
    },
    onMenuToggleTheme: (callback) => {
        electron_1.ipcRenderer.on('menu-toggle-theme', callback);
    },
    onFileOpened: (callback) => {
        electron_1.ipcRenderer.on('file-opened', (_event, data) => callback(data));
    },
    // 移除监听
    removeAllListeners: (channel) => {
        electron_1.ipcRenderer.removeAllListeners(channel);
    },
    // 平台信息
    platform: process.platform
});

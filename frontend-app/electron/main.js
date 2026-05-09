import { app, BrowserWindow, Menu, dialog, ipcMain } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join, basename } from 'path';
import { readFile, writeFile } from 'fs/promises';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const isDev = process.env.ELECTRON_DEV === 'true';
let mainWindow = null;
function createWindow() {
    const winOptions = {
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        backgroundColor: '#09090b',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: join(__dirname, 'preload.js')
        }
    };
    if (process.platform === 'darwin') {
        winOptions.titleBarStyle = 'hiddenInset';
        winOptions.trafficLightPosition = { x: 16, y: 18 };
    }
    mainWindow = new BrowserWindow(winOptions);
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
// 创建应用菜单
function createMenu() {
    const template = [
        {
            label: 'MarkFlow',
            submenu: [
                { role: 'about', label: '关于 MarkFlow' },
                { type: 'separator' },
                { role: 'services', label: '服务' },
                { type: 'separator' },
                { role: 'hide', label: '隐藏 MarkFlow' },
                { role: 'hideOthers', label: '隐藏其他' },
                { role: 'unhide', label: '显示全部' },
                { type: 'separator' },
                { role: 'quit', label: '退出 MarkFlow' }
            ]
        },
        {
            label: '文件',
            submenu: [
                {
                    label: '新建',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => mainWindow?.webContents.send('menu-new')
                },
                {
                    label: '打开...',
                    accelerator: 'CmdOrCtrl+O',
                    click: () => handleOpenFile()
                },
                { type: 'separator' },
                {
                    label: '保存',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => mainWindow?.webContents.send('menu-save')
                },
                {
                    label: '另存为...',
                    accelerator: 'CmdOrCtrl+Shift+S',
                    click: () => mainWindow?.webContents.send('menu-save-as')
                },
                { type: 'separator' },
                {
                    label: '导出为 HTML',
                    accelerator: 'CmdOrCtrl+E',
                    click: () => mainWindow?.webContents.send('menu-export-html')
                }
            ]
        },
        {
            label: '编辑',
            submenu: [
                { role: 'undo', label: '撤销' },
                { role: 'redo', label: '重做' },
                { type: 'separator' },
                { role: 'cut', label: '剪切' },
                { role: 'copy', label: '复制' },
                { role: 'paste', label: '粘贴' },
                { role: 'selectAll', label: '全选' }
            ]
        },
        {
            label: '视图',
            submenu: [
                {
                    label: '分屏视图',
                    accelerator: 'CmdOrCtrl+1',
                    click: () => mainWindow?.webContents.send('menu-view', 'split')
                },
                {
                    label: '仅编辑器',
                    accelerator: 'CmdOrCtrl+2',
                    click: () => mainWindow?.webContents.send('menu-view', 'editor')
                },
                {
                    label: '仅预览',
                    accelerator: 'CmdOrCtrl+3',
                    click: () => mainWindow?.webContents.send('menu-view', 'preview')
                },
                { type: 'separator' },
                {
                    label: '切换主题',
                    accelerator: 'CmdOrCtrl+T',
                    click: () => mainWindow?.webContents.send('menu-toggle-theme')
                },
                { type: 'separator' },
                { role: 'togglefullscreen', label: '切换全屏' }
            ]
        },
        {
            label: '窗口',
            submenu: [
                { role: 'minimize', label: '最小化' },
                { role: 'zoom', label: '缩放' },
                { type: 'separator' },
                { role: 'front', label: '前置全部窗口' }
            ]
        }
    ];
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}
// 打开文件
async function handleOpenFile() {
    if (!mainWindow)
        return;
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
            { name: '所有文件', extensions: ['*'] }
        ]
    });
    if (!result.canceled && result.filePaths.length > 0) {
        const filePath = result.filePaths[0];
        try {
            const content = await readFile(filePath, 'utf-8');
            mainWindow.webContents.send('file-opened', { path: filePath, content });
        }
        catch (err) {
            const error = err;
            dialog.showErrorBox('打开失败', `无法读取文件: ${error.message}`);
        }
    }
}
// IPC: 打开文件对话框（供渲染进程调用）
ipcMain.handle('open-file', async () => {
    if (!mainWindow)
        return { success: false, error: 'No window' };
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
            { name: '所有文件', extensions: ['*'] }
        ]
    });
    if (result.canceled || result.filePaths.length === 0) {
        return { success: false, canceled: true };
    }
    const filePath = result.filePaths[0];
    try {
        const content = await readFile(filePath, 'utf-8');
        return {
            success: true,
            path: filePath,
            content,
            name: basename(filePath)
        };
    }
    catch (err) {
        const error = err;
        return { success: false, error: error.message };
    }
});
// IPC: 另存为
ipcMain.handle('save-file', async (_event, { content, defaultName }) => {
    if (!mainWindow)
        return { success: false, error: 'No window' };
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: defaultName,
        filters: [
            { name: 'Markdown', extensions: ['md'] },
            { name: '所有文件', extensions: ['*'] }
        ]
    });
    if (result.canceled || !result.filePath) {
        return { success: false, canceled: true };
    }
    try {
        await writeFile(result.filePath, content, 'utf-8');
        return { success: true, path: result.filePath };
    }
    catch (err) {
        const error = err;
        return { success: false, error: error.message };
    }
});
// IPC: 直接保存到指定路径
ipcMain.handle('save-file-direct', async (_event, { path, content }) => {
    try {
        await writeFile(path, content, 'utf-8');
        return { success: true };
    }
    catch (err) {
        const error = err;
        return { success: false, error: error.message };
    }
});
// IPC: 导出HTML
ipcMain.handle('export-html', async (_event, { html, defaultName }) => {
    if (!mainWindow)
        return { success: false, error: 'No window' };
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: defaultName.replace(/\.(md|markdown)$/i, '.html'),
        filters: [{ name: 'HTML', extensions: ['html'] }]
    });
    if (result.canceled || !result.filePath) {
        return { success: false, canceled: true };
    }
    const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${defaultName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; line-height: 1.8; }
    pre { background: #f4f4f5; padding: 16px; border-radius: 8px; overflow-x: auto; }
    code { background: #f4f4f5; padding: 2px 6px; border-radius: 4px; }
    blockquote { border-left: 4px solid #6366f1; margin: 0; padding-left: 16px; color: #666; }
  </style>
</head>
<body>${html}</body>
</html>`;
    try {
        await writeFile(result.filePath, fullHtml, 'utf-8');
        return { success: true, path: result.filePath };
    }
    catch (err) {
        const error = err;
        return { success: false, error: error.message };
    }
});
app.whenReady().then(() => {
    createWindow();
    createMenu();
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

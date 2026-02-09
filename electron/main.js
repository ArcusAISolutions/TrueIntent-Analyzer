const { app, BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.


const SCRAPE_SCRIPTS = {
    twitter: `
        // Simplified Twitter Scraper Logic
        Array.from(document.querySelectorAll('[data-testid="messageEntry"]'))
            .map(el => {
                const text = el.innerText;
                const isMe = el.closest('[data-testid="messageEntry"]').classList.contains('r-13qz1uu'); // Simplified check
                return (isMe ? "Me: " : "Them: ") + text;
            }).join('\\n');
    `
};

async function handleScrape(event, platform) {
    console.log(`Scraping ${platform}...`);

    // 1. Create a hidden window
    const scraperWindow = new BrowserWindow({
        show: false,
        width: 800,
        height: 600,
        webPreferences: {
            offscreen: true // Headless mode essentially
        }
    });

    try {
        // 2. Navigate to target
        const url = platform === 'twitter' ? 'https://x.com/messages' : 'https://web.whatsapp.com';
        await scraperWindow.loadURL(url);

        // 3. Wait for content to load (simplified)
        // In a real app we would check for login state and prompt user if needed
        // For this demo we execute the script assuming logged in or just grab whatever is there

        // Wait 5 seconds for React hydration on target site
        await new Promise(r => setTimeout(r, 5000));

        const result = await scraperWindow.webContents.executeJavaScript(SCRAPE_SCRIPTS[platform] || "return document.body.innerText");

        scraperWindow.close();
        return result || "No content found. Are you logged in?";

    } catch (e) {
        console.error("Scrape failed:", e);
        if (!scraperWindow.isDestroyed()) scraperWindow.close();
        return `Error scraping: ${e.message}`;
    }
}

function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    const mainWindow = new BrowserWindow({
        width: Math.min(1400, width),
        height: Math.min(1000, height),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        backgroundColor: '#0f172a', // Match the app theme
        titleBarStyle: 'hidden', // Custom title bar
        titleBarOverlay: {
            color: '#0f172a',
            symbolColor: '#cbd5e1',
            height: 48
        }
    });

    // Load the Vite app
    const isDev = process.env.IS_DEV === 'true';

    if (isDev) {
        mainWindow.loadURL('http://localhost:5174');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
    }
}

app.whenReady().then(() => {
    ipcMain.handle('scrape', handleScrape);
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

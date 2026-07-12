const { app, ipcMain, BrowserWindow, screen } = require("electron");
const path = require("path");
const url = require("url");
const CAT_MOVE_DURATION = 7000;
let mainWindow;

ipcMain.handle("move-bottom-right", () => {

  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;

  moveWindowTo(
    width - mainWindow.getBounds().width,
    height - mainWindow.getBounds().height
  );

});

ipcMain.handle("close-window", () => {
  const win = BrowserWindow.getFocusedWindow();
  if (win) win.close();
});

ipcMain.handle("move-center", () => {

  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;

  const bounds = mainWindow.getBounds();

  moveWindowTo(
    Math.round(width / 2 - bounds.width / 2),
    Math.round(height / 2 - bounds.height / 2)
  );

});

function moveWindowTo(targetX, targetY) {
  return new Promise((resolve) => {

    const win = mainWindow;

    if (!win) {
      resolve();
      return;
    }

    const start = win.getBounds();

    const fps = 60;
    const steps = fps * (CAT_MOVE_DURATION / 1000);

    let i = 0;

    const interval = CAT_MOVE_DURATION / steps;


    const timer = setInterval(() => {

      i++;

      const progress = i / steps;

      const ease = 1 - Math.pow(1 - progress, 3);


      const x = Math.round(
        start.x + (targetX - start.x) * ease
      );

      const y = Math.round(
        start.y + (targetY - start.y) * ease
      );


      win.setPosition(x, y);


      if (i >= steps) {
        clearInterval(timer);
        resolve(); // <-- tell React movement finished
      }

    }, interval);

  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    title: "Pixel Cat Timer",
    width: 280,
    height: 280,
    icon: path.join(
      __dirname,
      "../src/assets/icon.icns"
    ),
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    resizable: false,
    alwaysOnTop: true,
    hasShadow: false,
      webPreferences: {
    nodeIntegration: true,
    contextIsolation: false,
  },
  });

  const startUrl = url.format({
    pathname: path.join(__dirname, "../build/index.html"),
    protocol: "file:",
    slashes: true,
  });

  mainWindow.loadURL(startUrl);

  // 🔥 IMPORTANT: wait until window is fully ready + shown
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.setAlwaysOnTop(true, "floating");
    mainWindow.setVisibleOnAllWorkspaces(true);
    mainWindow.center();
  });
}

app.whenReady().then(createMainWindow);
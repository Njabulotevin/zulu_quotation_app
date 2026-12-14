const {
    app,
    BrowserWindow,
    protocol,
    net,
} = require("electron");

const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");

// Register protocol before Electron is ready
protocol.registerSchemesAsPrivileged([
    {
        scheme: "app",
        privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            stream: true,
        },
    },
]);

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1440,
        height: 900,

        minWidth: 1000,
        minHeight: 700,

        title: "Given Zulu Photography",

        backgroundColor: "#F7F7F7",

        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
        },
    });

    if (app.isPackaged) {
        mainWindow.loadURL("app://localhost/index.html");
    } else {
        mainWindow.loadURL("http://localhost:3000");
    }
}

app.whenReady().then(() => {
    const outputDirectory = path.resolve(
        __dirname,
        "../out"
    );

    protocol.handle("app", async (request) => {
        const url = new URL(request.url);

        let requestedPath = decodeURIComponent(url.pathname);

        if (requestedPath === "/") {
            requestedPath = "/index.html";
        }

        const filePath = path.resolve(
            outputDirectory,
            "." + requestedPath
        );

        // Prevent access outside the exported application
        const relative = path.relative(
            outputDirectory,
            filePath
        );

        if (
            relative.startsWith("..") ||
            path.isAbsolute(relative)
        ) {
            return new Response("Forbidden", {
                status: 403,
            });
        }

        let resolvedFile = filePath;

        if (
            fs.existsSync(resolvedFile) &&
            fs.statSync(resolvedFile).isDirectory()
        ) {
            resolvedFile = path.join(
                resolvedFile,
                "index.html"
            );
        }

        if (!fs.existsSync(resolvedFile)) {
            return new Response("Not found", {
                status: 404,
            });
        }

        return net.fetch(
            pathToFileURL(resolvedFile).toString()
        );
    });

    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

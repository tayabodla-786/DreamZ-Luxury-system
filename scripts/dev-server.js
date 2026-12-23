const http = require("http");
const fs = require("fs");
const path = require("path");

const firstPort = Number(process.env.PORT || 5173);
const root = path.resolve(__dirname, "..");
const maxPort = firstPort + 20;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function createServer() {
  return http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400);
      response.end("Invalid URL");
      return;
    }

    const requestedPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.resolve(root, "." + requestedPath);

    if (!filePath.startsWith(root + path.sep)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    fs.stat(filePath, (statError, stats) => {
      if (statError || !stats.isFile()) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }

      fs.readFile(filePath, (readError, content) => {
        if (readError) {
          console.error(`Unable to read ${filePath}:`, readError);
          response.writeHead(500);
          response.end("Unable to load the requested file");
          return;
        }

        response.writeHead(200, {
          "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
          "Cache-Control": "no-store"
        });
        response.end(content);
      });
    });
  });
}

function listen(port) {
  const server = createServer();

  server.once("error", error => {
    if (error.code === "EADDRINUSE" && !process.env.PORT && port < maxPort) {
      console.warn(`Port ${port} is busy; trying ${port + 1}.`);
      listen(port + 1);
      return;
    }

    console.error(`Unable to start the development server on port ${port}:`, error.message);
    process.exitCode = 1;
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`DREAMZ LUXURY running at http://127.0.0.1:${port}`);
  });
}

listen(firstPort);

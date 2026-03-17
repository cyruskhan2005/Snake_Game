import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createServer } from "node:http";

const root = process.cwd();
const port = Number(process.env.PORT || 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
};

function getFilePath(urlPath) {
  const sanitized = normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const requested = sanitized === "/" ? "/index.html" : sanitized;
  return join(root, requested);
}

createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const filePath = getFilePath(url.pathname);

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const type = contentTypes[extname(filePath)] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  createReadStream(filePath).pipe(res);
}).listen(port, () => {
  console.log(`Snake game running at http://localhost:${port}`);
});

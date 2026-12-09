import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";

const files = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/style.css", "style.css"],
  ["/script.js", "script.js"],
  ["/assets/layout.jpeg", "assets/layout.jpeg"],
  ["/assets/logoclaro.jpg", "assets/logoclaro.jpg"],
  ["/assets/video_1.mp4", "assets/video_1.mp4"],
  ["/assets/portfolio/porta-capsulas.png", "assets/portfolio/porta-capsulas.png"],
  ["/assets/portfolio/presepio-natalino.png", "assets/portfolio/presepio-natalino.png"],
  ["/assets/portfolio/caneca-porta-lata.png", "assets/portfolio/caneca-porta-lata.png"],
  ["/assets/portfolio/casinha-de-natal.png", "assets/portfolio/casinha-de-natal.png"],
]);

const contentTypes = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  mp4: "video/mp4",
  webp: "image/webp",
};

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 5173);

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const pathname = request.url.split("?", 1)[0];
  const file = files.get(pathname) ?? (/^\/assets\/frames\/frame_\d{4}\.webp$/.test(pathname) ? pathname.slice(1) : undefined);
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  const source = new URL(file, import.meta.url);
  let size;
  try {
    ({ size } = await stat(source));
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
    return;
  }

  const extension = file.split(".").at(-1);
  const headers = {
    "Content-Type": contentTypes[extension],
    "Content-Length": size,
    "Cache-Control": extension === "webp" ? "public, max-age=86400" : "no-cache",
  };
  let status = 200;
  let streamOptions;

  // Servir intervalos do MP4 permite avançar no vídeo sem baixar o arquivo inteiro.
  if (extension === "mp4") {
    headers["Accept-Ranges"] = "bytes";
    const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "");
    if (match) {
      const [, first, last] = match;
      const start = first ? Number(first) : Math.max(0, size - Number(last));
      const end = first && last ? Math.min(size - 1, Number(last)) : size - 1;
      if (start > end || !Number.isSafeInteger(start)) {
        response.writeHead(416, { "Content-Range": "bytes */" + size }).end();
        return;
      }
      status = 206;
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
      headers["Content-Length"] = end - start + 1;
      streamOptions = { start, end };
    }
  }

  response.writeHead(status, headers);
  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const stream = createReadStream(source, streamOptions);
  stream.on("error", error => response.destroy(error));
  response.on("close", () => stream.destroy());
  stream.pipe(response);
});

server.listen(port, host, () => {
  console.log("3L's Impressao 3D: http://" + host + ":" + server.address().port);
});

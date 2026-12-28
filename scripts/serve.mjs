import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const types = {
  html: "text/html",
  css: "text/css",
  mjs: "text/javascript",
  json: "application/json",
  svg: "image/svg+xml",
};
const port = Number(process.env.PORT ?? 8080);
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/" || path === "/lab")
      return res.writeHead(302, { location: "/lab/" }).end();
    const file = path === "/lab/" ? "/lab/index.html" : path;
    if (!/^\/(lab|assets)\/[\w-]+\.(html|mjs|css|json|svg)$/.test(file))
      throw Error();
    const data = await readFile(new URL(".." + file, import.meta.url));
    res
      .writeHead(200, {
        "Content-Type": types[file.split(".").pop()] + "; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      })
      .end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port + "/lab/"),
);

#!/usr/bin/env node
/**
 * Headless .riv → PNG frames via Puppeteer + Rive canvas runtime.
 *
 * Usage:
 *   node export.mjs ../untitled.riv
 *   node export.mjs ../untitled.riv --fps 12 --seconds 2 --size 240
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const out = { fps: 12, seconds: 2, size: 240, riv: null, outDir: null };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--fps") out.fps = Number(argv[++i]);
    else if (a === "--seconds") out.seconds = Number(argv[++i]);
    else if (a === "--size") out.size = Number(argv[++i]);
    else if (a === "--out") out.outDir = argv[++i];
    else rest.push(a);
  }
  out.riv = rest[0];
  return out;
}

function contentType(p) {
  if (p.endsWith(".html")) return "text/html; charset=utf-8";
  if (p.endsWith(".js")) return "text/javascript";
  if (p.endsWith(".riv")) return "application/octet-stream";
  if (p.endsWith(".wasm")) return "application/wasm";
  return "application/octet-stream";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.riv) {
    console.error("Usage: node export.mjs path/to/file.riv [--fps 12] [--seconds 2] [--size 240]");
    process.exit(1);
  }

  const rivPath = path.resolve(args.riv);
  if (!fs.existsSync(rivPath)) {
    console.error("Missing riv:", rivPath);
    process.exit(1);
  }

  const outDir = path.resolve(
    args.outDir || path.join(__dirname, "..", "frames")
  );
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) {
    if (f.startsWith("frame_") && f.endsWith(".png")) {
      fs.unlinkSync(path.join(outDir, f));
    }
  }

  // Serve render.html + the riv file
  const rivName = "input.riv";
  const rivBytes = fs.readFileSync(rivPath);
  const renderHtml = fs.readFileSync(path.join(__dirname, "render.html"));

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname === "/" || url.pathname === "/render.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(renderHtml);
      return;
    }
    if (url.pathname === "/" + rivName) {
      res.writeHead(200, { "Content-Type": "application/octet-stream" });
      res.end(rivBytes);
      return;
    }
    res.writeHead(404);
    res.end("not found");
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address();
  const total = Math.max(1, Math.round(args.fps * args.seconds));
  const pageUrl =
    `http://127.0.0.1:${port}/render.html?riv=/${rivName}` +
    `&size=${args.size}&duration=${args.seconds}`;

  console.log("Serving on", port);
  console.log("Opening", pageUrl);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-web-security"],
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  page.on("console", (msg) => console.log("[page]", msg.text()));
  page.on("pageerror", (e) => console.error("[pageerror]", e.message));
  page.on("requestfailed", (req) =>
    console.error("[reqfail]", req.url(), req.failure()?.errorText)
  );
  page.on("response", (res) => {
    if (res.status() >= 400) console.error("[http]", res.status(), res.url());
  });

  await page.goto(pageUrl, { waitUntil: "networkidle0" });
  await page.waitForFunction("window.__ready === true", { timeout: 60000 });

  const error = await page.evaluate(() => window.__error);
  if (error) {
    console.error("Rive load error:", error);
    await browser.close();
    server.close();
    process.exit(1);
  }

  const meta = await page.evaluate(() => window.__meta);
  console.log("Rive meta:", JSON.stringify(meta, null, 2));

  // duration from Rive is often in frames when paired with fps
  let durationSec = args.seconds;
  const anim0 = meta?.animations?.[0];
  if (anim0?.duration && anim0?.fps) {
    const asFrames = anim0.duration / anim0.fps;
    durationSec = asFrames > 0.2 ? asFrames : anim0.duration;
  }
  // Cap capture length for ESP32 flash; still span the whole timeline
  const captureSec = Math.min(durationSec, Math.max(args.seconds, durationSec));
  const frameCount = Math.min(24, Math.max(8, Math.round(args.fps * Math.min(captureSec, 2.5))));
  const dt = captureSec / frameCount;
  console.log(
    `Capturing ${frameCount} frames over ${captureSec.toFixed(2)}s (dt=${dt.toFixed(3)}s)`
  );

  // Reset to start: recreate page state by seeking from 0 with large reverse not available —
  // reload is heavy; instead advance from current with computed dt spanning the clip.
  // Re-navigate for a clean t=0.
  await page.goto(pageUrl, { waitUntil: "networkidle0" });
  await page.waitForFunction("window.__ready === true", { timeout: 60000 });

  const canvasEl = await page.$("#c");
  let blank = 0;
  for (let i = 0; i < frameCount; i++) {
    await page.evaluate(async (step) => {
      await window.__advance(step);
    }, dt);

    const file = path.join(
      outDir,
      `frame_${String(i + 1).padStart(4, "0")}.png`
    );
    await canvasEl.screenshot({ path: file, omitBackground: false });

    // PNG blank check (WebGL getImageData probes are unreliable)
    const buf = fs.readFileSync(file);
    // crude: decoded via page again
    const lit = await page.evaluate(async (pathHint) => {
      // read pixels from canvas after draw
      const c = document.getElementById("c");
      const probe = document.createElement("canvas");
      probe.width = c.width;
      probe.height = c.height;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(c, 0, 0);
      const data = ctx.getImageData(0, 0, probe.width, probe.height).data;
      let n = 0;
      for (let i = 0; i < data.length; i += 16) {
        if (data[i] > 12 || data[i + 1] > 12 || data[i + 2] > 12) n++;
      }
      return n;
    }, file);
    // Prefer file size heuristic + python later; treat tiny pure-black pngs
    const isBlank = buf.length < 800;
    if (isBlank) blank++;

    console.log(
      `frame ${i + 1}/${frameCount} (${buf.length}B)${isBlank ? " (tiny/blank?)" : ""} → ${path.basename(file)}`
    );
  }

  await browser.close();
  server.close();

  if (blank === frameCount) {
    console.error("ERROR: all frames look blank/tiny.");
    process.exit(2);
  }

  console.log(`Done. Wrote ${frameCount} frames to ${outDir}`);
  console.log(
    "Next:\n  python3 tools/frames_to_rgb565.py tools/frames --fps",
    args.fps,
    "--size 220\n  ~/.platformio/penv/bin/pio run -t uploadfs\n  ~/.platformio/penv/bin/pio run -t upload"
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

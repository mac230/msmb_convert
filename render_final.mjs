// render.mjs
import { chromium } from "playwright";
import path from "node:path";

const url = process.argv[2];
if (!url) {
  console.error("Usage: node render.mjs <url-or-file-url>");
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 800 },
});

await page.goto(url, { waitUntil: "networkidle" });

// Wait for fonts/images/mathjax (and a tiny extra layout settle)
await page.evaluate(async () => {
  if (document.fonts?.ready) await document.fonts.ready;

  await Promise.all(
    Array.from(document.images).map((img) => {
      if (img.complete) return null;
      return new Promise((res) => {
        img.onload = img.onerror = () => res(null);
      });
    })
  );

  if (window.MathJax?.startup?.promise) await window.MathJax.startup.promise;

  // let layout settle after MathJax replaces nodes
  await new Promise((r) => setTimeout(r, 250));
});

// Print overrides
await page.addStyleTag({ path: path.resolve("pdf-overrides.css") });

// Use print media
await page.emulateMedia({ media: "print" });

// Produce PDF
await page.pdf({
  path: "pw_out.pdf",
  printBackground: true,

  // More predictable than preferCSSPageSize alone for Quarto pages
  format: "Letter", // or "A4"
  margin: { top: "0.75in", right: "0.75in", bottom: "0.75in", left: "0.75in" },

  // Helps avoid clipping for some layouts
  scale: 0.98,

  // keep if you want, but format/margins usually win for stability
  preferCSSPageSize: false,

  tagged: true,
});

await browser.close();

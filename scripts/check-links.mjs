#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const REGISTRY_PATH = resolve(process.cwd(), "src/lib/projects/registry.ts");
const TIMEOUT_MS = 10_000;

function extractUrls(source) {
  const urls = new Set();
  const matches = source.matchAll(/\b(?:liveUrl|githubUrl):\s*"(https:\/\/[^"]+)"/g);
  for (const match of matches) {
    urls.add(match[1]);
  }
  return Array.from(urls);
}

async function checkUrl(url) {
  const start = Date.now();
  const run = async (method) => {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "user-agent": "ByteSerix-LinkCheck/2.0",
      },
    });
    return { status: res.status, latencyMs: Date.now() - start };
  };

  try {
    let result = await run("HEAD");
    if (result.status === 405 || result.status === 501 || result.status === 403) {
      result = await run("GET");
    }
    return {
      url,
      ok: result.status >= 200 && result.status < 400,
      status: result.status,
      latencyMs: result.latencyMs,
    };
  } catch (err) {
    return {
      url,
      ok: false,
      status: null,
      latencyMs: Date.now() - start,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const source = readFileSync(REGISTRY_PATH, "utf8");
  const urls = extractUrls(source);

  if (urls.length === 0) {
    console.error("No URLs found in project registry.");
    process.exit(1);
  }

  console.log(`Checking ${urls.length} ByteSerix demo & GitHub URLs...\n`);
  const results = await Promise.all(urls.map(checkUrl));

  let failed = 0;
  for (const r of results) {
    const tag = r.ok ? "OK  " : "FAIL";
    const statusText = r.status !== null ? String(r.status) : "ERR";
    const detail = r.error ? ` (${r.error})` : "";
    console.log(`[${tag}] ${statusText.padStart(3)}  ${String(r.latencyMs).padStart(4)}ms  ${r.url}${detail}`);
    if (!r.ok) failed += 1;
  }

  console.log(`\nSummary: ${results.length - failed}/${results.length} reachable.`);
  if (failed > 0) {
    process.exit(1);
  }
}

main();

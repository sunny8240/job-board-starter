// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { findJob, loadJobs, removeSavedJob, saveJob, savedJobs, searchJobs } from "./lib/jobs.js";

const PORT = Number(process.env.PORT ?? 3000);
const savedJobsPath = new URL("./saved-jobs.json", import.meta.url);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let body = "";
  for await (const chunk of req) body += chunk;
  return JSON.parse(body);
}

async function loadSavedIds() {
  return JSON.parse(await readFile(savedJobsPath, "utf8"));
}

async function storeSavedIds(ids) {
  await writeFile(savedJobsPath, JSON.stringify(ids, null, 2));
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const savedIds = await loadSavedIds();
        return sendJson(res, 200, savedJobs(jobs, savedIds));
      }
      if (req.method === "POST" && url.pathname === "/api/saved") {
        const { jobId } = await readJson(req);
        if (!jobId) return sendJson(res, 400, { error: "jobId is required" });
        const jobs = await loadJobs();
        if (!findJob(jobs, jobId)) return sendJson(res, 404, { error: "Job not found" });
        const savedIds = await loadSavedIds();
        await storeSavedIds(saveJob(savedIds, jobId));
        return sendJson(res, 200, { saved: true });
      }
      const removeMatch = url.pathname.match(/^\/api\/saved\/([^/]+)$/);
      if (req.method === "DELETE" && removeMatch) {
        const jobId = decodeURIComponent(removeMatch[1]);
        const savedIds = await loadSavedIds();
        await storeSavedIds(removeSavedJob(savedIds, jobId));
        return sendJson(res, 200, { saved: false });
      }
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}

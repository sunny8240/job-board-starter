import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createApp } from "../server.js";

const savedJobsPath = new URL("../saved-jobs.json", import.meta.url);

test("saved jobs API saves once, lists and removes jobs", async () => {
  await writeFile(savedJobsPath, "[]");
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://localhost:${server.address().port}`;

  try {
    const firstSave = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j2" })
    });
    assert.equal(firstSave.status, 200);

    const duplicateSave = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j2" })
    });
    assert.equal(duplicateSave.status, 200);
    assert.deepEqual(JSON.parse(await readFile(savedJobsPath, "utf8")), ["j2"]);

    const listResponse = await fetch(`${baseUrl}/api/saved`);
    const saved = await listResponse.json();
    assert.deepEqual(saved.map((job) => job.id), ["j2"]);

    const removeResponse = await fetch(`${baseUrl}/api/saved/j2`, { method: "DELETE" });
    assert.equal(removeResponse.status, 200);
    assert.deepEqual(JSON.parse(await readFile(savedJobsPath, "utf8")), []);

    const unknownResponse = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "unknown" })
    });
    assert.equal(unknownResponse.status, 404);
    assert.deepEqual(await unknownResponse.json(), { error: "Job not found" });
  } finally {
    await writeFile(savedJobsPath, "[]");
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

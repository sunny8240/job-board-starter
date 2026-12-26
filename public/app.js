const list = document.getElementById("jobs");
const savedList = document.getElementById("savedJobs");
const search = document.getElementById("search");

function renderJob(job, container, removable) {
  const li = document.createElement("li");
  li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = removable ? "Remove" : "Save";
  button.addEventListener("click", async () => {
    if (removable) {
      await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
    } else {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: job.id })
      });
    }
    showAll(search.value);
    showSaved();
  });
  li.append(document.createElement("br"), button);
  container.append(li);
}

async function showAll(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  list.innerHTML = "";
  for (const job of jobs) {
    renderJob(job, list, false);
  }
}

async function showSaved() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();
  savedList.innerHTML = "";
  for (const job of jobs) {
    renderJob(job, savedList, true);
  }
}

search.addEventListener("input", () => showAll(search.value));
showAll();
showSaved();

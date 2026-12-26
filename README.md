# Job Board - Saved Jobs

This is a small job board made with Node.js. I added a saved jobs feature to
the starter application.

## What I built

- A **Save** button for each job.
- A **Saved jobs** section on the same page.
- A **Remove** button for jobs in the saved jobs section.
- Server APIs for saving, listing and removing jobs.
- A JSON file so saved jobs remain available after the page or server is
  restarted.
- Tests for the saved jobs helper functions and API.

Saving the same job more than once does not create duplicates. The API also
returns a clear error if an unknown job ID is sent.

## Run the project

Node.js 20 or newer is required. No packages need to be installed.

The repository can be cloned with:

```text
git clone https://github.com/sunny8240/job-board-starter.git
cd job-board-starter
```

From the project folder, run:

```text
npm start
```

Then open `http://localhost:3000`.

To run the tests:

```text
npm test
```

The tests use Node.js's built-in test runner.

## Decision

I kept the saved job IDs in `saved-jobs.json` instead of using a database.
This is enough for the brief and keeps the implementation simple.

## What I would do next

With more time, I would improve browser error messages and store saved jobs
separately for each user rather than using one shared server file.

## AI assistance

AI-assisted tools were used as a coding aid. I reviewed and adjusted the
implementation and tests, and checked that the project met the brief.

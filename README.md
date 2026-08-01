# OrangeHRM Playwright Automation

![CI](https://github.com/latunjibams/ORANGEHRM-AUTOMATION-PLAYWRIGHT/actions/workflows/playwright.yml/badge.svg)

Automated end-to-end tests for the [OrangeHRM open-source demo](https://opensource-demo.orangehrmlive.com) using Playwright with TypeScript.

## Target
- URL: https://opensource-demo.orangehrmlive.com

## User Flows Automated (7 flows)
1. **Valid Login** — authenticates and lands on Dashboard.
2. **Invalid Login** — verifies the "Invalid credentials" error.
3. **Add Employee + Verify Search** — creates an employee with a unique name/ID per run and confirms it appears in search results.
4. **Data-Driven Employee Creation** — parameterized test that creates and searches three unique employees.
5. **Negative Validation** — submits empty required fields and asserts inline error messages on both Add Employee and Login.
6. **High-Risk: Delete Employee** — creates a unique employee, deletes it, and retries the search to confirm removal.
7. **Empty Credentials Login** — verifies required-field validation on the login form.


> **High-risk justification:** Deleting an employee is high-risk because it is irreversible, affects shared demo data, and can introduce flakiness if concurrent users modify records. We mitigate this by using run-unique test data and resilient retry logic post-deletion.


## What I would do differently against a dedicated test environment with seeded data

- **1** If I had a dedicated test environment with seeded data, I would make a few changes to improve the test suite.
- **2** I would run more tests in parallel because there would be no risk of other users changing the data while the tests are running.
- **3** Instead of creating unique employee names using timestamps, I would use pre-created test data. This would make the tests easier to maintain and the results more consistent.
- **4** I would use APIs or setup scripts to create and clean up test data before and after each test instead of relying on the UI. This would make the tests faster and more reliable.
- **5** I would use separate test accounts for different test scenarios instead of using the same Admin account for every test. This helps avoid conflicts when multiple tests are running.
- **6** I would also increase browser coverage by adding more browsers and screen sizes since the environment would be stable and dedicated for testing.



## Cross-Browser
- Chromium (default)
- Firefox

## Run Locally
```bash
npm install
npx playwright install --with-deps chromium firefox
npm run test
npx playwright show-report
```

> **Note on concurrency:**
> `playwright.config.ts` is set to run tests sequentially (`fullyParallel: false` and `workers: 1`).
> When you run `npm run test`, Chromium tests run first, then Firefox tests run — never simultaneously.

## Run Individual Tests
If you do not want to run the full suite, you can target specific files, tests, or browsers:

```bash
# Run a single test file
npx playwright test tests/login.spec.ts

# Run a single test by its title
npx playwright test -g "Valid login should redirect to Dashboard"

# Run only in Chromium (skip Firefox)
npx playwright test --project=chromium

# Run a specific file in headed mode (visible browser)
npx playwright test tests/employee.spec.ts --headed --project=chromium
```

## CI
A GitHub Actions workflow (`.github/workflows/playwright.yml`) orchestrates the pipeline.

### Triggers
- **Push & Pull Requests** to `main` / `master`
- **Nightly scheduled runs** at 02:00 UTC (`cron: '0 2 * * *'`)
- **Manual dispatch** via `workflow_dispatch`

### Jobs (parallel where possible)
| Job | Purpose | Parallel? |
|-----|---------|-----------|
| `lint` | TypeScript type-check (`tsc --noEmit`) | — |
| `ui-tests` | Playwright suite across Chromium + Firefox with **test sharding** | Yes — 2 shards × 2 browsers = 4 parallel runners |
| `known-bugs` | Runs `@known-bug` tagged tests separately with `continue-on-error` | Yes (runs alongside `ui-tests` after lint) |

### Test Sharding
The UI test job splits the suite into shards so each browser runs across multiple runners:
```bash
# Equivalent CI command for shard 1/2 on Chromium
npx playwright test --project=chromium --shard=1/2
```

### Expected-Failure / Known-Bug Handling
We keep the main pipeline green without masking real regressions:

1. **`test.fixme()`** inside a test skips it as "fixme." The suite passes and the bug is tracked in the report.
2. **`test.fail()`** expects the test to fail; if it unexpectedly starts passing, the suite turns red so you remove the annotation.
3. **`@known-bug` tag + isolated CI job** — known-bug tests are excluded from the main run (`--grep-invert=@known-bug`) and executed in a separate job with `continue-on-error: true`. This prevents flaky/broken scenarios from blocking merges while still surfacing logs and artifacts.

### Artifacts
Every run uploads:
- **HTML reports** per browser/shard (`playwright-report/`)
- **Failure artifacts** (`test-results/` — screenshots, traces, videos on failure)
- **Known-bugs report** (retained for 3 days)


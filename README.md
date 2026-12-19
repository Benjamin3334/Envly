# Envly

**Catch missing, empty, duplicate and leaked environment variables before they break your deploy.**

Paste your `.env` and your `.env.example` (or a production file). Envly shows exactly what doesn't match and generates a clean `.env.example` for you.

**Nothing leaves your browser.** Envly runs entirely in the tab. Your values are never sent anywhere, stored, or even shown in the results.

<img width="941" height="479" alt="image" src="https://github.com/user-attachments/assets/5b0d5fd5-2e6a-413d-893b-ba759c4f6999" />


**Live demo:** _add your link here once the site is deployed_

---

## Why Envly?

Everyone has lost an hour to "it works on my machine" because of one missing line in `.env`. Envly fixes the small, repeated pain of:

- a teammate adding a variable without telling anyone
- a `.env.example` that is out of date
- production missing a variable that exists locally
- a real secret pasted into an example file and committed

It does one job and tries to do it well.

## What it does

- **Compares two env files** and lists every variable as matching, empty locally, missing in the reference, or missing locally.
- **Flags possible secrets** in the reference file, using known key patterns (AWS, Stripe, GitHub, OpenAI, Anthropic, Slack, Google, private keys, and database URLs with passwords) plus real-looking values in secret-named variables.
- **Catches duplicate variables**, where the last value silently wins.
- **Generates a `.env.example`** from your local file. Values are stripped, and comments and structure are kept.
- **Shows variable names only.** Values never appear in the results.

## How to use it

1. Open the app (`index.html`).
2. Paste your local `.env` on the left.
3. Paste your `.env.example` or production file on the right.
4. Click **Check files**.

Want to try it first? Click **Load a sample**, or paste the files from the [`examples/`](examples) folder.

### Example

Using the files in `examples/`, Envly reports:

| Variable | Result |
| --- | --- |
| `DATABASE_URL`, `DEBUG`, `STRIPE_SECRET_KEY` | Matches |
| `SENTRY_DSN` | Empty locally |
| `NEW_FEATURE_FLAG` | Missing in reference |
| `REDIS_URL` | Missing locally |
| `JWT_SECRET` | Missing locally, and a real-looking value in the reference file |
| `APP_URL` | Duplicate in the local file |

## Run it locally

Envly is a single HTML file with no build step and no dependencies.

```bash
git clone https://github.com/YOUR-USERNAME/envly.git
cd envly
open index.html   # or just double-click the file
```

## Privacy

- All checking happens in your browser with JavaScript.
- There is no backend, no analytics on your file contents, and no network request that includes your data.
- You can verify this: open your browser's developer tools, go to the Network tab, and run a check.

Envly looks at the files you paste in. It does not scan your git history, so use a dedicated scanner for that.

## Limitations

- Secret detection is pattern-based, so it can miss unusual secrets and occasionally flag harmless values.
- The parser covers common `.env` syntax (comments, `export`, quotes, multiline quoted values) but not every dotenv dialect.

## Roadmap

These are planned, not built yet:

- [ ] GitHub Action to check env files on every push
- [ ] Command-line version for local use and CI
- [ ] Git history scanning
- [ ] Saved projects and team sharing

Have an idea or found a bug? Open an issue.

## License

[MIT](LICENSE)


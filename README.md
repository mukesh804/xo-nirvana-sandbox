# xo-nirvana-sandbox

Fixture repository for the **true persistence test** on Nirvana agent sandboxes (OpenSandbox).

It exists to be cloned inside a sandbox, have its dependencies installed and then survive a pause/resume cycle — so that persistence is demonstrated against genuine on-disk state (a git working tree plus a multi-thousand-file `node_modules`) rather than a synthetic marker file.

## What the test proves

| Step | Action | What it establishes |
|---|---|---|
| 1 | `git clone` this repo into `/workspace` | Real git metadata on the persistent volume |
| 2 | `npm install` | Thousands of small files and directories — a real inode workload |
| 3 | `npm run verify` | Every dependency loads and runs; emits a version fingerprint |
| 4 | Pause | Compute is released — the pod is deleted, the volume is retained |
| 5 | Resume | A new pod attaches to the same volume |
| 6 | `npm run verify` again | Same fingerprint, same file count, same tree hash, clean `git status` |

The test passes only when the post-resume fingerprint, `node_modules` file count and structural tree hash are **identical** to the pre-pause values, and the git working tree is still clean at the same commit.

## Why these dependencies

`express`, `lodash`, `axios`, `chalk`, `dayjs` and `uuid` pull in a transitive tree of roughly a hundred packages and several thousand files. That is large enough to be a meaningful storage test and small enough to install well inside the sandbox's provisioning gate.

## Layout

- `src/index.js` — a small Express service; exercises the runtime dependencies.
- `src/verify.js` — loads every dependency, exercises each one, and prints a JSON report with a stable `versionsHash`. Exits non-zero if anything fails to load.

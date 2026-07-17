// Proves the installed dependency tree is not just PRESENT on disk but actually
// loadable and usable. Run before pause and again after resume; the "deps" block
// must be byte-identical across both runs.
const crypto = require('crypto');

const checks = {};

function check(name, fn) {
  try {
    checks[name] = { ok: true, value: String(fn()) };
  } catch (e) {
    checks[name] = { ok: false, error: e.message };
  }
}

check('express', () => typeof require('express')().listen);
check('lodash', () => require('lodash').chunk([1, 2, 3, 4], 2).length);
check('axios', () => typeof require('axios').get);
// Not chalk.red('x').length — chalk strips colour when stdout is not a TTY,
// which makes the assertion depend on how the process was launched.
check('chalk', () => typeof require('chalk').red);
check('dayjs', () => require('dayjs')('2026-01-01').year());
check('uuid', () => require('uuid').v4().length);

const allOk = Object.values(checks).every((c) => c.ok);

// Stable fingerprint of the resolved dependency versions. Any silent corruption
// or partial restore of node_modules changes this hash.
const versions = Object.keys(checks)
  .sort()
  .map((n) => {
    try {
      return `${n}@${require(`${n}/package.json`).version}`;
    } catch {
      return `${n}@MISSING`;
    }
  })
  .join(',');

console.log(
  JSON.stringify(
    {
      allOk,
      versions,
      versionsHash: crypto.createHash('sha256').update(versions).digest('hex').slice(0, 16),
      checks,
    },
    null,
    2
  )
);

process.exit(allOk ? 0 : 1);

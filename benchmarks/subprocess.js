const { execFileSync } = require('child_process');

const EXEC_TIMEOUT_MS = 20_000;

function exec(cmd, args = [], opts = {}) {
  return execFileSync(cmd, args, { timeout: EXEC_TIMEOUT_MS, ...opts });
}

function tryExec(cmd, args = [], opts = {}) {
  try {
    exec(cmd, args, { encoding: 'utf8', stdio: 'pipe', ...opts });
    return { ok: true, stderr: '' };
  } catch (e) {
    return { ok: false, stderr: (e.stderr || e.message || '').slice(0, 500) };
  }
}

// ponytail: probe once; macOS and many Linux images ship python3 only.
let pythonCmd;
function python() {
  if (pythonCmd) return pythonCmd;
  for (const cmd of ['python3', 'python']) {
    if (tryExec(cmd, ['-c', 'import sys']).ok) return pythonCmd = cmd;
  }
  return pythonCmd = 'python3';
}

module.exports = { exec, python, tryExec };

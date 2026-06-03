const fs = require("node:fs/promises");
const path = require("node:path");

module.exports = async function afterPack(context) {
  if (context.electronPlatformName !== "linux") return;

  const executableName = context.packager.appInfo.productFilename;
  const executablePath = path.join(context.appOutDir, executableName);
  const realExecutableName = `${executableName}.bin`;
  const realExecutablePath = path.join(context.appOutDir, realExecutableName);
  const chromeSandboxPath = path.join(context.appOutDir, "chrome-sandbox");

  await fs.rename(executablePath, realExecutablePath);
  await fs.writeFile(executablePath, [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    'APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"',
    `exec "$APP_DIR/${realExecutableName}" --no-sandbox "$@"`,
    ""
  ].join("\n"));
  await fs.chmod(executablePath, 0o755);
  await fs.rm(chromeSandboxPath, { force: true });
};

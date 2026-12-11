import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const { REPOMAP_ROOT: root, REPOMAP_PROFILE: profile } = process.env;
const { repositoryPath } = await import(pathToFileURL(join(root, "repomap.mjs")));
const browser = await repositoryPath(root, profile, "expgolemclone/browser-config");
execFileSync("pwsh", ["-NoProfile", "-File", join(browser, "tests", "run-all.ps1")], {
  stdio: "inherit",
});

// Publish dist/ to the gh-pages branch of the origin remote (GitHub Pages serves that branch).
// Usage: npm run deploy
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: "inherit" });
const origin = execSync("git remote get-url origin").toString().trim();
const rev = execSync("git rev-parse --short HEAD").toString().trim();

writeFileSync("dist/.nojekyll", "");
sh("git init -q -b gh-pages", "dist");
sh("git add -A", "dist");
sh(`git commit -q -m "Deploy ${rev}"`, "dist");
sh(`git push -f "${origin}" gh-pages`, "dist");
console.log("Deployed " + rev + " to gh-pages");

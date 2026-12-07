// Publish dist/ to GitHub Pages:
//   https://stella-sora-team-ranking.github.io/ (main branch of the organization's .github.io repo)
//   https://tharattaps.github.io/Stella-Sora-Team-Ranking/ (gh-pages branch of origin, the old address)
// Usage: npm run deploy
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const SITE = "https://github.com/Stella-Sora-Team-Ranking/Stella-Sora-Team-Ranking.github.io.git";
const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: "inherit" });
const origin = execSync("git remote get-url origin").toString().trim();
const rev = execSync("git rev-parse --short HEAD").toString().trim();

writeFileSync("dist/.nojekyll", "");
sh("git init -q -b gh-pages", "dist");
sh("git add -A", "dist");
sh(`git commit -q --allow-empty -m "Deploy ${rev}"`, "dist");
sh(`git push -f "${SITE}" gh-pages:main`, "dist");
sh(`git push -f "${origin}" gh-pages`, "dist");
console.log("Deployed " + rev + " to " + SITE + " and the gh-pages branch of origin");

import { execFileSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { submitIndexNow } from "./submit-indexnow.mjs";

const domain = "hkschool.guide";
const scope = "max-jia-s-projects";
const projectId = "prj_S4Tg974vvoehK6X2cKKbOEejojfU";
const [deploymentId, ...urls] = process.argv.slice(2);
const key = process.env.INDEXNOW_KEY;

function getDeployment(identifier) {
  return JSON.parse(execFileSync("vercel", ["api", `/v13/deployments/${identifier}`, "--scope", scope], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    timeout: 25_000,
  }));
}

try {
  if (!/^dpl_[A-Za-z0-9]+$/.test(deploymentId ?? "") || !urls.length) {
    throw new Error("Pass the staged production deployment ID followed by the changed public paths.");
  }
  if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    throw new Error("Set the same INDEXNOW_KEY configured for production.");
  }
  const candidate = getDeployment(deploymentId);
  if (candidate.id !== deploymentId || candidate.projectId !== projectId ||
    candidate.target !== "production" || candidate.readyState !== "READY") {
    throw new Error("The deployment is not a READY production deployment for hk-school-guide.");
  }

  if (getDeployment(domain).id !== deploymentId) {
    execFileSync("vercel", ["promote", deploymentId, "--scope", scope, "--yes"], { stdio: "inherit", timeout: 120_000 });
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    if (getDeployment(domain).id === deploymentId) {
      const receipt = await submitIndexNow(urls, { key });
      console.log(JSON.stringify({ deploymentId, ...receipt }, null, 2));
      process.exit(0);
    }
    await setTimeout(3000);
  }
  throw new Error("The production domain did not resolve to the intended deployment.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

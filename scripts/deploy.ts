import cloudflareConfig from "../cloudflare.config.ts";
import { version } from "../package.json";

if (process.env.LIFE_TEST_STATE || process.env.RESOURCE_ENV === "test") {
	throw new Error(
		"Deploy requires production configuration; never deploy the local/test environment",
	);
}
if (typeof cloudflareConfig !== "function") {
	throw new Error("cloudflare.config.ts must export a mode-aware defineConfig function");
}
const config = cloudflareConfig({ mode: "production", isPreview: false });
const worker = config.worker;
const env = worker?.env as Record<string, { value?: string; id?: string }> | undefined;
const dbId = env?.DB?.id;
if (
	worker?.name !== "life" ||
	env?.RESOURCE_ENV?.value !== "production" ||
	env?.DATA_TARGET?.value !== "production" ||
	!env?.ACCESS_AUD?.value ||
	env?.TEST_ACCESS_JWKS?.value ||
	worker.workersDev ||
	worker.previewUrls ||
	!dbId ||
	!/^[a-f0-9-]{36}$/.test(dbId)
) {
	throw new Error(
		"Complete and verify production Worker, Access and D1 configuration before deploying",
	);
}
for (const command of [
	["bun", "run", "build"],
	["bun", "x", "cf", "deploy", "--prebuilt", "--dry-run"],
	["bun", "x", "cf", "d1", "migrations", "list", dbId, "--dir", "worker/migrations"],
	["bun", "x", "cf", "d1", "migrations", "apply", dbId, "--dir", "worker/migrations"],
	["bun", "x", "cf", "deploy", "--prebuilt", "--tag", `v${version}`],
]) {
	const child = Bun.spawn(command, { stdin: "inherit", stdout: "inherit", stderr: "inherit" });
	if (await child.exited) throw new Error(`Deployment stopped: ${command.join(" ")}`);
}

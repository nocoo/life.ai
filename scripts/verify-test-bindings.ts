import { realpathSync } from "node:fs";
import { resolve, sep } from "node:path";
import cloudflareConfig from "../cloudflare.config.ts";

function resolveConfig(mode: string) {
	if (typeof cloudflareConfig !== "function") {
		throw new Error("cloudflare.config.ts must export a mode-aware defineConfig function");
	}
	return cloudflareConfig({ mode, isPreview: false });
}

export function verifyLocalBindings(statePath: string): void {
	const prod = resolveConfig("production");
	const test = resolveConfig("test");
	const root = realpathSync(new URL("..", import.meta.url));
	const state = realpathSync(statePath);
	const testWorker = test.worker;
	const prodWorker = prod.worker;
	if (!testWorker || !prodWorker) {
		throw new Error("Worker configuration is required in cloudflare.config.ts");
	}
	const testEnv = testWorker.env as Record<string, { value?: string; id?: string }> | undefined;
	const prodEnv = prodWorker.env as Record<string, { value?: string; id?: string }> | undefined;
	if (
		process.env.RESOURCE_ENV !== "test" ||
		testEnv?.RESOURCE_ENV?.value !== "test" ||
		testEnv?.DATA_TARGET?.value !== "local"
	) {
		throw new Error("Tests require test mode with local DATA_TARGET");
	}
	if (!state.startsWith(resolve(root, ".cloudflare/tests") + sep)) {
		throw new Error("Tests require a fresh .cloudflare/tests/<run> directory");
	}
	if (
		testWorker.domains?.length ||
		testWorker.workersDev ||
		JSON.stringify(testWorker).includes('"remote":true')
	) {
		throw new Error("Tests cannot bind remote resources or routes");
	}
	if (!testEnv?.DB?.id || testEnv.DB.id === prodEnv?.DB?.id) {
		throw new Error("Local database IDs must differ from production");
	}
}

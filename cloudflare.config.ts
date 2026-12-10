import { bindings, defineConfig } from "cf/config";

export default defineConfig((ctx) => {
	switch (ctx.mode) {
		case "local":
		case "test": {
			const isTest = ctx.mode === "test";
			return {
				accountId: "d51a8fde361e4be31db17d8c56737c1f",
				worker: {
					name: "life-local",
					compatibilityDate: "2026-09-13",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "worker/index.ts",
					workersDev: false,
					previewUrls: false,
					observability: {
						enabled: true,
						headSamplingRate: 1,
					},
					assets: {
						notFoundHandling: "single-page-application",
						runWorkerFirst: true,
					},
					env: {
						RESOURCE_ENV: bindings.text(isTest ? "test" : "development"),
						DATA_TARGET: bindings.text("local"),
						ACCESS_TEAM_DOMAIN: bindings.text("nocoo.cloudflareaccess.com"),
						ACCESS_AUD: bindings.text("life-local-only"),
						APP_ORIGIN: bindings.text("https://life.dev.hexly.ai"),
						INGEST_HOST: bindings.text("life.worker.hexly.ai"),
						TEST_ACCESS_JWKS: bindings.text(isTest ? (process.env.LIFE_TEST_JWKS ?? "") : ""),
						AI_SETTINGS_KEY: isTest
							? bindings.text(process.env.LIFE_TEST_AI_SETTINGS_KEY ?? "")
							: bindings.secret(),
						DB: bindings.d1({
							name: "life-local",
							id: "00000000-0000-4000-8000-000000000001",
						}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
		case "devprod": {
			return {
				accountId: "d51a8fde361e4be31db17d8c56737c1f",
				worker: {
					name: "life-devprod",
					compatibilityDate: "2026-09-13",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "worker/index.ts",
					workersDev: false,
					previewUrls: false,
					observability: {
						enabled: true,
						headSamplingRate: 1,
					},
					assets: {
						notFoundHandling: "single-page-application",
						runWorkerFirst: true,
					},
					env: {
						RESOURCE_ENV: bindings.text("development"),
						DATA_TARGET: bindings.text("production"),
						ACCESS_TEAM_DOMAIN: bindings.text("nocoo.cloudflareaccess.com"),
						ACCESS_AUD: bindings.text("life-local-only"),
						APP_ORIGIN: bindings.text("https://life.dev.hexly.ai"),
						INGEST_HOST: bindings.text("life.worker.hexly.ai"),
						TEST_ACCESS_JWKS: bindings.text(""),
						AI_SETTINGS_KEY: bindings.secret(),
						DB: bindings.d1({
							name: "life",
							id: "50a1d276-d24b-4c07-82af-e14683116489",
							dev: {
								remote: true,
							},
						}),
						AI: bindings.ai({
							dev: {
								remote: true,
							},
						}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
		default: {
			return {
				accountId: "d51a8fde361e4be31db17d8c56737c1f",
				worker: {
					name: "life",
					compatibilityDate: "2026-09-13",
					compatibilityFlags: ["nodejs_compat"],
					entrypoint: "worker/index.ts",
					workersDev: false,
					previewUrls: false,
					observability: {
						enabled: true,
						headSamplingRate: 1,
					},
					assets: {
						notFoundHandling: "single-page-application",
						runWorkerFirst: true,
					},
					domains: ["life.hexly.ai", "life.worker.hexly.ai"],
					env: {
						RESOURCE_ENV: bindings.text("production"),
						DATA_TARGET: bindings.text("production"),
						ACCESS_TEAM_DOMAIN: bindings.text("nocoo.cloudflareaccess.com"),
						ACCESS_AUD: bindings.text(
							"3d1df7c70e4cb094a5bd4a1c2ec7a81aad0d5265e93f8b89424a206859269503",
						),
						APP_ORIGIN: bindings.text("https://life.hexly.ai"),
						INGEST_HOST: bindings.text("life.worker.hexly.ai"),
						TEST_ACCESS_JWKS: bindings.text(""),
						AI_SETTINGS_KEY: bindings.secret(),
						DB: bindings.d1({
							name: "life",
							id: "50a1d276-d24b-4c07-82af-e14683116489",
						}),
						AI: bindings.ai({}),
						ASSETS: bindings.assets(),
					},
				},
			};
		}
	}
});

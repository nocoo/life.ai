import { homedir } from "node:os";
import { resolve } from "node:path";
import { verifyLocalBindings } from "./verify-test-bindings";

const LOCAL_DB_ID = "00000000-0000-4000-8000-000000000001";

interface CfD1RawStatement {
	success?: boolean;
	results?: {
		columns?: string[];
		rows?: unknown[][];
	};
	meta?: Record<string, unknown>;
}

export async function executeLocalSql(
	state: string,
	sql: string,
): Promise<
	{ results: Record<string, unknown>[]; success?: boolean; meta?: Record<string, unknown> }[]
> {
	verifyLocalBindings(state);
	const child = Bun.spawn(
		[
			"node",
			"node_modules/cf/bin/cf",
			"d1",
			"raw",
			LOCAL_DB_ID,
			"--local",
			"--mode",
			"test",
			"--persist-to",
			state,
			"--body",
			JSON.stringify({ sql }),
			"-q",
		],
		{ env: testEnvironment(state), stdout: "pipe", stderr: "pipe" },
	);
	const [stdout, stderr, code] = await Promise.all([
		new Response(child.stdout).text(),
		new Response(child.stderr).text(),
		child.exited,
	]);
	if (code) throw new Error(`Local SQLite command failed: ${stderr || stdout}`);
	const parsed = JSON.parse(stdout) as CfD1RawStatement[];
	return parsed.map((statement) => {
		const columns = statement.results?.columns ?? [];
		const rows = statement.results?.rows ?? [];
		return {
			success: statement.success,
			meta: statement.meta,
			results: rows.map((row) =>
				Object.fromEntries(columns.map((column, index) => [column, row[index]])),
			),
		};
	});
}

export function testEnvironment(state?: string): Record<string, string | undefined> {
	const env: Record<string, string | undefined> = {
		...process.env,
		RESOURCE_ENV: "test",
	};
	for (const key of Object.keys(env)) {
		if (/^(CLOUDFLARE_|CF_)/.test(key)) delete env[key];
	}
	delete env.AI_SETTINGS_KEY;
	delete env.OPENAI_API_KEY;
	delete env.ANTHROPIC_API_KEY;
	delete env.NO_COLOR;
	delete env.FORCE_COLOR;
	if (state) {
		// Linux Playwright also uses XDG_CACHE_HOME; retain its installed browser binaries.
		if (process.platform === "linux" && !env.PLAYWRIGHT_BROWSERS_PATH) {
			env.PLAYWRIGHT_BROWSERS_PATH = resolve(
				process.env.XDG_CACHE_HOME || resolve(homedir(), ".cache"),
				"ms-playwright",
			);
		}
		// Keep cf CLI XDG paths away from the user's OAuth configuration.
		env.XDG_CONFIG_HOME = resolve(state, "config");
		env.XDG_CACHE_HOME = resolve(state, "cache");
	}
	return env;
}

export async function assertMarker(state: string): Promise<void> {
	const result = await executeLocalSql(state, "SELECT value FROM _test_marker WHERE key = 'env';");
	if (!Array.isArray(result) || result[0]?.results?.[0]?.value !== "test") {
		throw new Error("Refusing to touch a database without _test_marker(env=test)");
	}
}

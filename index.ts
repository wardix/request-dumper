import { Hono } from "hono";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";

const app = new Hono();

const DUMP_DIR = process.env.DUMP_DIR || "./dumps";

// Ensure dump directory exists
if (!existsSync(DUMP_DIR)) {
    await mkdir(DUMP_DIR, { recursive: true });
}

// Generate unique ID
function generateId(): string {
    return Math.random().toString(36).substring(2, 10);
}

// Sanitize path for filename
function sanitizePath(path: string): string {
    return path.replace(/^\//, "").replace(/\//g, "_") || "root";
}

// Catch all requests
app.all("*", async (c) => {
    const now = new Date();
    const timestamp = now.toISOString();
    const method = c.req.method;
    const path = c.req.path;
    const url = c.req.url;
    const headers = Object.fromEntries(c.req.raw.headers);

    // Get body if present
    let body: string | null = null;
    try {
        const contentType = c.req.header("content-type") || "";
        if (contentType.includes("application/json")) {
            body = JSON.stringify(await c.req.json());
        } else if (contentType.includes("text/")) {
            body = await c.req.text();
        } else if (contentType.includes("form")) {
            const formData = await c.req.formData();
            const formObj: Record<string, string> = {};
            formData.forEach((value, key) => {
                formObj[key] = value.toString();
            });
            body = JSON.stringify(formObj);
        } else {
            body = await c.req.text();
        }
    } catch {
        body = "[Could not parse body]";
    }

    // Build dump entry
    const entry = {
        timestamp,
        method,
        path,
        url,
        headers,
        body,
    };

    // Generate unique filename: timestamp_method_path_id.json
    const fileTimestamp = now.toISOString().replace(/[:.]/g, "-");
    const safePath = sanitizePath(path);
    const filename = `${fileTimestamp}_${method}_${safePath}_${generateId()}.json`;
    const filepath = `${DUMP_DIR}/${filename}`;

    // Write to individual file
    await writeFile(filepath, JSON.stringify(entry, null, 2));

    // Also log to console for visibility
    console.log(`[${timestamp}] ${method} ${path}`);

    return c.json({
        status: "captured",
        timestamp,
        method,
        path,
    });
});

const port = parseInt(process.env.PORT || "3000");

console.log(`🚀 Request Dumper running on http://localhost:${port}`);
console.log(`📁 Requests saved to: ${DUMP_DIR}/`);

export default {
    port,
    fetch: app.fetch,
};
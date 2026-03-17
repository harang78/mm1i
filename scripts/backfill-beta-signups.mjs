import { readFile } from "node:fs/promises";
import path from "node:path";

const GOOGLE_SCRIPT_URL = process.env.BETA_SIGNUP_GOOGLE_SCRIPT_URL?.trim();
const STORAGE_FILE =
  process.env.BETA_SIGNUP_STORAGE_PATH ??
  path.join(process.cwd(), ".data", "beta-signups.json");

if (!GOOGLE_SCRIPT_URL) {
  console.error("Missing BETA_SIGNUP_GOOGLE_SCRIPT_URL");
  process.exit(1);
}

const raw = await readFile(STORAGE_FILE, "utf8");
const parsed = JSON.parse(raw);

if (!Array.isArray(parsed)) {
  console.error("Invalid local signup file format");
  process.exit(1);
}

let created = 0;
let duplicate = 0;
let failed = 0;

for (const item of parsed) {
  if (
    !item ||
    typeof item !== "object" ||
    typeof item.email !== "string" ||
    typeof item.createdAt !== "string" ||
    typeof item.source !== "string"
  ) {
    failed += 1;
    continue;
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: item.email,
        createdAt: item.createdAt,
        source: item.source,
      }),
    });

    const text = await response.text();
    const data = JSON.parse(text);

    if (!response.ok) {
      failed += 1;
      console.error(`Failed to sync ${item.email}: request failed`);
      continue;
    }

    if (data.status === "created") {
      created += 1;
      continue;
    }

    if (data.status === "duplicate") {
      duplicate += 1;
      continue;
    }

    failed += 1;
    console.error(`Failed to sync ${item.email}: invalid response`);
  } catch (error) {
    failed += 1;
    console.error(`Failed to sync ${item.email}:`, error);
  }
}

console.log(
  JSON.stringify(
    {
      total: parsed.length,
      created,
      duplicate,
      failed,
    },
    null,
    2,
  ),
);

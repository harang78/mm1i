import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type BetaSignupRecord = {
  email: string;
  createdAt: string;
  source: "landing-page";
};

export type BetaSignupStatus = "created" | "duplicate";

const STORAGE_FILE =
  process.env.BETA_SIGNUP_STORAGE_PATH ??
  path.join(process.cwd(), ".data", "beta-signups.json");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GOOGLE_SCRIPT_TIMEOUT_MS = 10000;

let storageQueue = Promise.resolve();

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

export function hasGoogleSheetsIntegration() {
  return Boolean(process.env.BETA_SIGNUP_GOOGLE_SCRIPT_URL?.trim());
}

export function buildBetaSignupRecord(emailInput: string): BetaSignupRecord {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) {
    throw new Error("INVALID_EMAIL");
  }

  return {
    email,
    createdAt: new Date().toISOString(),
    source: "landing-page",
  };
}

async function ensureStorageFile() {
  await mkdir(path.dirname(STORAGE_FILE), { recursive: true });

  try {
    await readFile(STORAGE_FILE, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }

    await writeFile(STORAGE_FILE, "[]\n", "utf8");
  }
}

async function readSignups(): Promise<BetaSignupRecord[]> {
  await ensureStorageFile();

  const fileContent = await readFile(STORAGE_FILE, "utf8");
  if (!fileContent.trim()) {
    return [];
  }

  const parsed = JSON.parse(fileContent) as unknown;
  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.filter((item): item is BetaSignupRecord => {
    if (!item || typeof item !== "object") {
      return false;
    }

    const record = item as Partial<BetaSignupRecord>;
    return (
      typeof record.email === "string" &&
      typeof record.createdAt === "string" &&
      record.source === "landing-page"
    );
  });
}

async function writeSignups(records: BetaSignupRecord[]) {
  await writeFile(STORAGE_FILE, JSON.stringify(records, null, 2) + "\n", "utf8");
}

export async function getBetaSignupCount(): Promise<number> {
  const records = await readSignups();
  return records.length;
}

export async function createLocalBetaSignup(record: BetaSignupRecord): Promise<BetaSignupStatus> {
  let result: BetaSignupStatus = "duplicate";

  storageQueue = storageQueue.catch(() => undefined).then(async () => {
    const records = await readSignups();

    if (records.some((item) => item.email === record.email)) {
      result = "duplicate";
      return;
    }

    records.unshift(record);
    await writeSignups(records);
    result = "created";
  });

  await storageQueue;

  return result;
}

export async function createBetaSignup(emailInput: string): Promise<BetaSignupStatus> {
  const record = buildBetaSignupRecord(emailInput);
  return createLocalBetaSignup(record);
}

export async function syncBetaSignupToGoogleSheets(
  record: BetaSignupRecord,
): Promise<BetaSignupStatus> {
  const googleScriptUrl = process.env.BETA_SIGNUP_GOOGLE_SCRIPT_URL?.trim();
  if (!googleScriptUrl) {
    throw new Error("GOOGLE_SCRIPT_URL_MISSING");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GOOGLE_SCRIPT_TIMEOUT_MS);

  try {
    const response = await fetch(googleScriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(record),
      cache: "no-store",
      signal: controller.signal,
    });

    const text = await response.text();
    const data = JSON.parse(text) as { status?: string };

    if (!response.ok) {
      throw new Error("GOOGLE_SCRIPT_REQUEST_FAILED");
    }

    if (data.status === "created" || data.status === "duplicate") {
      return data.status;
    }

    throw new Error("GOOGLE_SCRIPT_INVALID_RESPONSE");
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("GOOGLE_SCRIPT_TIMEOUT");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

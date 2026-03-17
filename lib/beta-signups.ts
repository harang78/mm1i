export type BetaSignupRecord = {
  email: string;
  createdAt: string;
  source: "landing-page";
};

export type BetaSignupStatus = "created" | "duplicate";

type StorageModules = {
  mkdir: typeof import("node:fs/promises").mkdir;
  readFile: typeof import("node:fs/promises").readFile;
  writeFile: typeof import("node:fs/promises").writeFile;
  path: typeof import("node:path");
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GOOGLE_SCRIPT_TIMEOUT_MS = 10000;

let storageQueue = Promise.resolve();
let storageModulesPromise: Promise<StorageModules> | null = null;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

export function hasGoogleSheetsIntegration() {
  return Boolean(process.env.BETA_SIGNUP_GOOGLE_SCRIPT_URL?.trim());
}

export function shouldUseLocalFileStorage() {
  const explicitValue = process.env.BETA_SIGNUP_ENABLE_LOCAL_BACKUP?.trim().toLowerCase();

  if (explicitValue === "true") {
    return true;
  }

  if (explicitValue === "false") {
    return false;
  }

  return !hasGoogleSheetsIntegration();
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

async function getStorageModules(): Promise<StorageModules> {
  if (!storageModulesPromise) {
    storageModulesPromise = Promise.all([import("node:fs/promises"), import("node:path")]).then(
      ([fsModule, pathModule]) => ({
        mkdir: fsModule.mkdir,
        readFile: fsModule.readFile,
        writeFile: fsModule.writeFile,
        path: (pathModule.default ?? pathModule) as typeof import("node:path"),
      }),
    );
  }

  return storageModulesPromise;
}

async function getStorageFilePath() {
  const { path } = await getStorageModules();

  return process.env.BETA_SIGNUP_STORAGE_PATH ?? path.join(process.cwd(), ".data", "beta-signups.json");
}

async function ensureStorageFile() {
  const [{ mkdir, readFile, writeFile, path }, storageFile] = await Promise.all([
    getStorageModules(),
    getStorageFilePath(),
  ]);

  await mkdir(path.dirname(storageFile), { recursive: true });

  try {
    await readFile(storageFile, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }

    await writeFile(storageFile, "[]\n", "utf8");
  }
}

async function readSignups(): Promise<BetaSignupRecord[]> {
  const { readFile } = await getStorageModules();
  const storageFile = await getStorageFilePath();

  await ensureStorageFile();

  const fileContent = await readFile(storageFile, "utf8");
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
  const { writeFile } = await getStorageModules();
  const storageFile = await getStorageFilePath();

  await writeFile(storageFile, JSON.stringify(records, null, 2) + "\n", "utf8");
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

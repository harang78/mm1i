# Google Sheets Signup Setup

RoomAI beta signup emails can be synced to Google Sheets through a Google Apps Script web app.

## 1. Create the Sheet

- Create a new Google Sheet.
- Rename the first tab to `beta_signups`.
- Keep row 1 empty for now. The script will add the header row automatically.

## 2. Add the Apps Script

- Open `Extensions > Apps Script`.
- Replace the default script with the code below.

```javascript
const SHEET_NAME = "beta_signups";

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData && e.postData.contents ? e.postData.contents : "{}");
    const email = normalizeEmail_(payload.email);
    const createdAt = String(payload.createdAt || new Date().toISOString());
    const source = String(payload.source || "landing-page");

    if (!isValidEmail_(email)) {
      return jsonResponse_({ status: "invalid", message: "Invalid email" });
    }

    const sheet = getSheet_();
    ensureHeaderRow_(sheet);

    const existingEmails =
      sheet.getLastRow() > 1
        ? sheet
            .getRange(2, 1, sheet.getLastRow() - 1, 1)
            .getValues()
            .flat()
            .map((value) => normalizeEmail_(value))
        : [];

    if (existingEmails.includes(email)) {
      return jsonResponse_({ status: "duplicate" });
    }

    sheet.appendRow([email, createdAt, source]);

    return jsonResponse_({ status: "created" });
  } catch (error) {
    return jsonResponse_({
      status: "error",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

function getSheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error("Sheet not found: " + SHEET_NAME);
  }

  return sheet;
}

function ensureHeaderRow_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["email", "createdAt", "source"]);
  }
}

function normalizeEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function isValidEmail_(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
```

## 3. Deploy the Web App

- Click `Deploy > New deployment`.
- Choose `Web app`.
- Set `Execute as` to your Google account.
- Set `Who has access` to `Anyone`.
- Deploy and copy the web app URL.

Official references:

- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/content

## 4. Add the URL to the app

- Copy `.env.local.example` to `.env.local` if needed.
- Add the deployed web app URL:

```bash
BETA_SIGNUP_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/your-script-id/exec
```

- Restart the Next.js dev server after editing `.env.local`.

## 5. Backfill existing local signups

If you already collected emails before the Google Sheets integration, run:

```bash
npm run sync:beta-signups
```

This reads `/.data/beta-signups.json` and posts each record to the Apps Script web app. Duplicate emails are skipped.

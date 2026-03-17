import { NextResponse } from "next/server";
import {
  buildBetaSignupRecord,
  createLocalBetaSignup,
  hasGoogleSheetsIntegration,
  isValidEmail,
  normalizeEmail,
  shouldUseLocalFileStorage,
  syncBetaSignupToGoogleSheets,
} from "@/lib/beta-signups";

type BetaSignupPayload = {
  email?: unknown;
};

export async function POST(request: Request) {
  let payload: BetaSignupPayload;

  try {
    payload = (await request.json()) as BetaSignupPayload;
  } catch {
    return NextResponse.json(
      {
        status: "invalid",
        message: "요청 형식이 올바르지 않습니다.",
      },
      { status: 400 },
    );
  }

  const email = typeof payload.email === "string" ? normalizeEmail(payload.email) : "";

  if (!isValidEmail(email)) {
    return NextResponse.json(
      {
        status: "invalid",
        message: "올바른 이메일 주소를 입력해 주세요.",
      },
      { status: 400 },
    );
  }

  try {
    const record = buildBetaSignupRecord(email);

    if (hasGoogleSheetsIntegration()) {
      const remoteStatus = await syncBetaSignupToGoogleSheets(record);

      if (remoteStatus === "duplicate") {
        return NextResponse.json({
          status: "duplicate",
          message: "이미 신청된 이메일입니다. 같은 주소로 베타 안내를 보내드릴게요.",
        });
      }

      if (shouldUseLocalFileStorage()) {
        try {
          await createLocalBetaSignup(record);
        } catch (error) {
          console.error("Local signup backup failed", error);
        }
      }

      return NextResponse.json(
        {
          status: "created",
          message: "베타 신청이 완료되었습니다. 오픈 소식을 메일로 알려드릴게요.",
        },
        { status: 201 },
      );
    }

    const localStatus = await createLocalBetaSignup(record);

    if (localStatus === "duplicate") {
      return NextResponse.json({
        status: "duplicate",
        message: "이미 신청된 이메일입니다. 같은 주소로 베타 안내를 보내드릴게요.",
      });
    }

    return NextResponse.json(
      {
        status: "created",
        message: "베타 신청이 완료되었습니다. 오픈 소식을 메일로 알려드릴게요.",
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "신청 정보를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 500 },
    );
  }
}

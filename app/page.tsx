"use client";

import Image from "next/image";
import Link from "next/link";
import type {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useEffect, useState } from "react";

const MIN_SPLIT = 18;
const MAX_SPLIT = 82;
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzfP1nbLlw0AXwhn5T6joTCiCatcCwKXFvd_vmhpXzRb0zVgpogicEIvy2i-PhnqtciUw/exec";

const trustStats = [
  { value: "1분", label: "평균 생성 시간" },
  { value: "사진 1장", label: "필요한 건 이것뿐" },
  { value: "무료", label: "베타 기간 동안" },
];

const problems = [
  {
    title: "가구 없는 공간",
    description: "공간의 쓰임이 보이지 않으면 실제보다 덜 매력적으로 느껴집니다.",
  },
  {
    title: "어두운 매물 사진",
    description: "썸네일에서 이탈이 늘고 문의 전환이 떨어질 수 있습니다.",
  },
  {
    title: "상상하기 어려운 빈 방",
    description: "방문 전 단계에서 구매자와 임차인의 상상을 끌어내기 어렵습니다.",
  },
];

const steps = [
  {
    title: "사진 업로드",
    description: "빈 방 또는 정리 전 공간 사진 한 장만 올립니다.",
  },
  {
    title: "AI 공간 분석",
    description: "구조, 채광, 동선에 맞는 스타일과 가구 배치를 자동으로 잡습니다.",
  },
  {
    title: "인테리어 생성",
    description: "광고, 소개서, 상담용으로 바로 보여줄 수 있는 결과 이미지를 확인합니다.",
  },
];

const styles = [
  {
    name: "모던",
    nameEn: "Modern",
    desc: "신축 아파트, 오피스텔에 적합",
    src: "/placeholders/style-modern.webp",
    alt: "모던 스타일 거실 인테리어 예시",
  },
  {
    name: "미니멀",
    nameEn: "Minimal",
    desc: "원룸, 투룸 소형 평수에 적합",
    src: "/placeholders/style-minimal.webp",
    alt: "미니멀 스타일 거실 인테리어 예시",
  },
  {
    name: "럭셔리",
    nameEn: "Luxury",
    desc: "고급 빌라, 펜트하우스에 적합",
    src: "/placeholders/style-luxury.webp",
    alt: "럭셔리 스타일 거실 인테리어 예시",
  },
  {
    name: "북유럽",
    nameEn: "Scandinavian",
    desc: "신혼부부, 감성 인테리어 선호층에 적합",
    src: "/placeholders/style-scandinavian.webp",
    alt: "스칸디나비아 스타일 거실 인테리어 예시",
  },
];

type SubmitState = {
  tone: "success" | "duplicate" | "error";
  message: string;
};

export default function Home() {
  const [splitPosition, setSplitPosition] = useState(58);
  const [isDragging, setIsDragging] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState | null>(null);
  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${GOOGLE_SCRIPT_URL}?action=count`)
      .then((res) => res.json())
      .then((data: { count?: number }) => {
        if (typeof data.count === "number") {
          setWaitlistCount(data.count);
        }
      })
      .catch(() => {});
  }, []);

  const updateSplitValue = (value: number) => {
    setSplitPosition(Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, Math.round(value))));
  };

  const updateSplitPosition = (clientX: number, rect: DOMRect) => {
    const nextPosition = ((clientX - rect.left) / rect.width) * 100;
    updateSplitValue(nextPosition);
  };

  const handleComparePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateSplitPosition(event.clientX, event.currentTarget.getBoundingClientRect());
  };

  const handleComparePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSplitPosition(event.clientX, event.currentTarget.getBoundingClientRect());
  };

  const handleComparePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const handleCompareKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      updateSplitValue(splitPosition - 2);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      updateSplitValue(splitPosition + 2);
      return;
    }

    if (event.key === "PageDown") {
      event.preventDefault();
      updateSplitValue(splitPosition - 8);
      return;
    }

    if (event.key === "PageUp") {
      event.preventDefault();
      updateSplitValue(splitPosition + 8);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      updateSplitValue(MIN_SPLIT);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      updateSplitValue(MAX_SPLIT);
    }
  };

  const handleSignupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextEmail = email.trim();
    if (!nextEmail) {
      setSubmitState({
        tone: "error",
        message: "이메일 주소를 입력해 주세요.",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitState(null);

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify({ email: nextEmail, source: "landing-page" }),
      });

      // Google Apps Script with no-cors returns opaque response
      // We assume success if no error thrown
      if (response.type === "opaque") {
        setSubmitState({
          tone: "success",
          message: "베타 신청이 완료되었습니다. 오픈 소식을 메일로 알려드릴게요.",
        });
        setEmail("");
        setWaitlistCount((prev) => (prev !== null ? prev + 1 : 1));
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | { status?: string; message?: string }
        | null;

      const tone = payload?.status === "duplicate" ? "duplicate" :
                   payload?.status === "created" ? "success" : "error";

      if (tone === "error") {
        setSubmitState({
          tone: "error",
          message: payload?.message ?? "베타 신청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        });
        return;
      }

      setSubmitState({
        tone,
        message:
          payload?.message ??
          (tone === "duplicate"
            ? "이미 등록된 이메일입니다."
            : "베타 신청이 완료되었습니다."),
      });

      if (tone === "success") {
        setEmail("");
        setWaitlistCount((prev) => (prev !== null ? prev + 1 : 1));
      }
    } catch {
      setSubmitState({
        tone: "error",
        message: "네트워크 오류로 신청을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#hero" className="text-lg font-semibold tracking-tight sm:text-xl">
            RoomAI
          </a>
          <nav className="hidden items-center gap-8 text-sm text-black/60 md:flex">
            <a href="#before-after" className="transition hover:text-black">
              변환 예시
            </a>
            <a href="#problem" className="transition hover:text-black">
              문제
            </a>
            <a href="#how-it-works" className="transition hover:text-black">
              작동 방식
            </a>
            <a href="#styles" className="transition hover:text-black">
              스타일 예시
            </a>
          </nav>
          <a
            href="#signup"
            className="inline-flex h-10 items-center rounded-xl bg-[#4F46E5] px-3 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#4338CA] sm:px-4 sm:text-sm"
          >
            무료 베타 신청
          </a>
        </div>
      </header>

      <main>
        <section id="hero" className="section-wrap mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="reveal">
              <p className="inline-flex rounded-full border border-[#4F46E5]/20 bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                부동산 매물을 위한 AI 홈스테이징
              </p>
              <h1 className="mt-6 text-[clamp(2.75rem,11vw,4.9rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
                <span className="block">빈 방 한 장,</span>
                <span className="block">바로 문의 오는 매물 사진으로</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-black/65">
                사진만 올리면 AI가 가구 배치와 분위기를 완성합니다.
                구매자가 바로 상상할 수 있는 매물 이미지, 1분이면 충분해요.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="#signup"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#4F46E5] px-6 text-base font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-lg sm:w-auto"
                >
                  무료 베타 신청
                </a>
                <a
                  href="#before-after"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-black/10 px-6 text-base font-medium text-black transition hover:border-black/20 hover:bg-black/[0.02] sm:w-auto"
                >
                  변환 전후 보기
                </a>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {trustStats.map((item, index) => (
                  <article
                    key={item.label}
                    className="card-soft reveal rounded-xl p-4 sm:p-5"
                    style={{ animationDelay: `${(index + 2) * 80}ms` }}
                  >
                    <p className="text-2xl font-semibold tracking-tight">{item.value}</p>
                    <p className="mt-1 text-sm text-black/55">{item.label}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="reveal relative" style={{ animationDelay: "120ms" }}>
              <div className="absolute -inset-6 rounded-3xl bg-[#4F46E5]/15 blur-3xl" />
              <div className="card-strong relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-black/10 bg-gray-100 sm:aspect-[5/4] lg:aspect-video">
                <Image
                  src="/placeholders/hero.webp"
                  alt="밝고 정돈된 거실의 홈스테이징 예시"
                  fill
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/12 via-transparent to-white/15" />
              </div>
            </div>
          </div>
        </section>

        <section id="before-after" className="section-wrap section-muted">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center reveal">
              <h2 className="break-keep text-3xl font-semibold tracking-tight md:text-5xl">
                <span>비어 보이는 방을,</span>{" "}
                <span>문의가 생기는 첫인상으로</span>
              </h2>
              <p className="mt-4 text-lg text-black/65">
                방문 전에 공간이 그려지면 클릭과 문의가 더 빨라집니다.
              </p>
            </div>

            <div className="reveal mt-10 w-full rounded-xl border border-black/10 bg-white p-3 shadow-[0_24px_60px_rgba(17,17,17,0.08)] sm:p-4 md:p-6">
              <div
                className="group relative aspect-[4/5] cursor-ew-resize overflow-hidden rounded-xl border border-black/10 bg-gray-100 outline-none focus-visible:ring-4 focus-visible:ring-[#4F46E5]/20 focus-visible:ring-offset-4 sm:aspect-[5/4] lg:aspect-video"
                onPointerDown={handleComparePointerDown}
                onPointerMove={handleComparePointerMove}
                onPointerUp={handleComparePointerUp}
                onPointerLeave={handleComparePointerUp}
                onKeyDown={handleCompareKeyDown}
                onBlur={() => setIsDragging(false)}
                role="slider"
                tabIndex={0}
                aria-label="Before와 After 이미지 비교 슬라이더"
                aria-describedby="compare-instructions"
                aria-valuemin={MIN_SPLIT}
                aria-valuemax={MAX_SPLIT}
                aria-valuenow={splitPosition}
                aria-valuetext={`After 이미지가 ${splitPosition}% 보이도록 설정됨`}
              >
                <Image
                  src="/placeholders/after-room.webp"
                  alt="스테이징 후: 밝은 조명과 모던 가구가 배치된 거실"
                  fill
                  sizes="(min-width: 1024px) 72rem, 100vw"
                  className="object-cover"
                />

                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - splitPosition}% 0 0)` }}
                >
                  <Image
                    src="/placeholders/before-room.webp"
                    alt="스테이징 전: 빈 거실 공간"
                    fill
                    sizes="(min-width: 1024px) 72rem, 100vw"
                    className="object-cover"
                  />
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

                <div
                  className="pointer-events-none absolute bottom-0 top-0 w-px bg-white shadow-[0_0_0_1px_rgba(79,70,229,0.22)]"
                  style={{ left: `${splitPosition}%` }}
                >
                  <span
                    className={`absolute left-1/2 top-1/2 inline-flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4F46E5] bg-white shadow-md transition-transform transition-shadow duration-200 ease-out group-hover:scale-[1.03] group-hover:shadow-lg ${
                      isDragging ? "scale-[1.05] shadow-lg" : ""
                    }`}
                  />
                </div>

                <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white md:left-4 md:top-4">
                  Before
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#4F46E5] px-3 py-1 text-xs font-semibold text-white md:right-4 md:top-4">
                  After
                </span>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="flex flex-col items-start gap-3 text-sm text-black/60 md:flex-row md:items-center">
                  <span className="inline-flex rounded-full border border-black/10 bg-black/[0.02] px-3 py-1 font-medium text-black/70">
                    좌우로 드래그
                  </span>
                  <p id="compare-instructions" className="max-w-xl">
                    마우스로 좌우로 드래그하거나, 포커스 후 방향키로 비교 위치를 조절할 수 있습니다.
                  </p>
                </div>
                <a
                  href="#signup"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#4F46E5] px-6 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#4338CA] md:w-auto"
                >
                  지금 바로 시작하기
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="problem" className="section-wrap mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center reveal">
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              좋은 매물도 사진이 비어 보이면 지나칩니다
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-black/60">
              설명보다 먼저 보이는 건 썸네일입니다. 첫 화면에서 공간이 상상되지 않으면 문의 전환이 떨어집니다.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {problems.map((item, index) => (
              <article
                key={item.title}
                className="reveal rounded-xl border border-black/10 bg-white p-5 shadow-sm md:p-6"
                style={{ animationDelay: `${(index + 1) * 80}ms` }}
              >
                <p className="text-lg font-semibold tracking-tight">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-black/60">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="section-wrap section-muted">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center reveal">
              <p className="inline-flex rounded-full border border-[#4F46E5]/20 bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                RoomAI가 해결합니다
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">사진 한 장으로 바로 시작</h2>
              <p className="mt-4 text-lg leading-relaxed text-black/60">
                복잡한 편집 없이, 업로드부터 시안 확인까지 한 흐름으로 끝납니다.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <article
                  key={step.title}
                  className="reveal rounded-xl border border-black/10 bg-white p-5 shadow-sm md:p-6"
                  style={{ animationDelay: `${(index + 1) * 90}ms` }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF0FF] text-sm font-semibold tracking-wide text-[#4F46E5]">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <p className="mt-5 text-sm font-semibold text-black/45">Step {index + 1}</p>
                  <h3 className="mt-1 text-2xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-black/62">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="styles" className="section-wrap">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center reveal">
              <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">매물 톤에 맞는 스타일 예시</h2>
              <p className="mt-4 text-lg leading-relaxed text-black/60">
                모던, 미니멀, 럭셔리, 북유럽 무드까지 매물 성격에 맞는 시안을 비교할 수 있습니다.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {styles.map((style, index) => (
                <article
                  key={style.name}
                  className="reveal overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm"
                  style={{ animationDelay: `${(index + 1) * 80}ms` }}
                >
                  <div className="relative aspect-video bg-gray-100">
                    <Image
                      src={style.src}
                      alt={style.alt}
                      fill
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="border-t border-black/5 p-4">
                    <h3 className="text-lg font-semibold tracking-tight">
                      {style.name}
                      <span className="ml-1.5 text-sm font-normal text-black/40">{style.nameEn}</span>
                    </h3>
                    <p className="mt-1 text-sm text-black/55">{style.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="signup" className="section-wrap section-muted">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="reveal relative mx-auto max-w-4xl overflow-hidden rounded-[1.5rem] border border-black/10 bg-white p-6 text-center shadow-sm sm:p-8 md:p-12">
              <div className="pointer-events-none absolute -top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#4F46E5]/10 blur-3xl" />
              <h2 className="relative text-3xl font-semibold tracking-tight md:text-5xl">
                오픈 전에 무료 베타로 먼저 써보세요
              </h2>
              <p className="relative mt-4 text-lg leading-relaxed text-black/65">
                신청자를 우선 순서대로 안내하고, 베타 기간 동안 사용할 무료 생성 크레딧을 제공합니다.
              </p>

              <form
                className="relative mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
                onSubmit={handleSignupSubmit}
                aria-describedby="signup-note signup-feedback"
              >
                <label htmlFor="email" className="sr-only">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  required
                  autoComplete="email"
                  placeholder="you@email.com"
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isSubmitting}
                  className="h-12 flex-1 rounded-xl border border-black/15 px-4 text-base outline-none ring-[#4F46E5]/25 transition placeholder:text-black/35 focus:ring-4"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#4F46E5] px-6 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#4338CA] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                >
                  {isSubmitting ? "신청 중..." : "무료 베타 신청"}
                </button>
              </form>
              {waitlistCount !== null && waitlistCount > 0 && (
                <p className="relative mt-3 text-sm font-medium text-[#4F46E5]">
                  현재 {waitlistCount.toLocaleString()}명이 베타 오픈을 기다리고 있어요
                </p>
              )}
              <p id="signup-note" className="relative mt-2 text-sm text-black/45">
                입력한 이메일은 베타 오픈 안내 발송에만 사용합니다.
              </p>
              <div id="signup-feedback" className="relative mt-4 min-h-6" aria-live="polite">
                {submitState ? (
                  <p
                    role={submitState.tone === "error" ? "alert" : "status"}
                    className={`text-sm font-medium ${
                      submitState.tone === "success"
                        ? "text-emerald-700"
                        : submitState.tone === "duplicate"
                          ? "text-amber-700"
                          : "text-red-600"
                    }`}
                  >
                    {submitState.message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-lg font-semibold text-[#111111]">RoomAI</p>
              <p className="mt-1 text-sm text-black/55">AI 홈스테이징 이미지 생성 서비스</p>
            </div>
            <div className="flex flex-col gap-4 text-sm md:flex-row md:gap-8">
              <div>
                <p className="font-medium text-black/80">문의</p>
                <a href="mailto:ing7806@daum.net" className="mt-1 block text-black/55 hover:text-[#4F46E5]">
                  ing7806@daum.net
                </a>
              </div>
              <div>
                <p className="font-medium text-black/80">법적 고지</p>
                <div className="mt-1 flex gap-3 text-black/55">
                  <Link href="/terms" className="hover:text-[#4F46E5]">
                    이용약관
                  </Link>
                  <Link href="/privacy" className="hover:text-[#4F46E5]">
                    개인정보처리방침
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-black/5 pt-6 text-xs text-black/40">
            <p>© 2025 RoomAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "개인정보처리방침 | RoomAI",
  description: "RoomAI 개인정보처리방침",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <header className="border-b border-black/5">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center px-4 sm:px-6">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            RoomAI
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight">개인정보처리방침</h1>
        <p className="mt-2 text-sm text-black/50">최종 수정일: 2025년 1월 1일</p>

        <div className="prose prose-neutral mt-10 max-w-none">
          <section className="mt-8">
            <h2 className="text-xl font-semibold">1. 개인정보의 수집 항목 및 수집 방법</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              RoomAI(이하 &quot;서비스&quot;)는 베타 서비스 안내를 위해 다음과 같은 개인정보를 수집합니다.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li><strong>수집 항목:</strong> 이메일 주소</li>
              <li><strong>수집 방법:</strong> 베타 신청 폼을 통한 직접 입력</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">2. 개인정보의 수집 및 이용 목적</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li>베타 서비스 오픈 안내 발송</li>
              <li>서비스 관련 공지사항 전달</li>
              <li>서비스 개선을 위한 통계 분석 (비식별 처리)</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">3. 개인정보의 보유 및 이용 기간</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              수집된 개인정보는 베타 서비스 종료 후 1년간 보관되며, 이후 지체 없이 파기됩니다.
              다만, 관련 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관됩니다.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">4. 개인정보의 제3자 제공</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              서비스는 이용자의 개인정보를 제3자에게 제공하지 않습니다.
              다만, 법령에 의한 요청이 있는 경우에는 예외로 합니다.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">5. 개인정보의 파기 절차 및 방법</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li><strong>파기 절차:</strong> 보유 기간 만료 시 지체 없이 파기</li>
              <li><strong>파기 방법:</strong> 전자적 파일은 복구 불가능한 방법으로 영구 삭제</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">6. 이용자의 권리</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              이용자는 언제든지 자신의 개인정보에 대한 열람, 수정, 삭제를 요청할 수 있습니다.
              요청은 아래 연락처로 보내주시면 지체 없이 처리하겠습니다.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">7. 개인정보 보호책임자</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li><strong>담당:</strong> RoomAI 운영팀</li>
              <li><strong>이메일:</strong> ing7806@daum.net</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">8. 개인정보처리방침의 변경</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              본 방침은 법령 또는 서비스 정책 변경에 따라 수정될 수 있으며,
              변경 시 서비스 내 공지를 통해 안내드립니다.
            </p>
          </section>

          <section className="mt-8">
            <p className="leading-relaxed text-black/70">본 개인정보처리방침은 2025년 1월 1일부터 적용됩니다.</p>
          </section>
        </div>
      </main>

      <footer className="border-t border-black/5">
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
          <Link href="/" className="text-sm text-black/50 hover:text-[#4F46E5]">
            ← 홈으로 돌아가기
          </Link>
        </div>
      </footer>
    </div>
  );
}

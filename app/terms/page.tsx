import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "이용약관 | RoomAI",
  description: "RoomAI 서비스 이용약관",
};

export default function TermsPage() {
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
        <h1 className="text-3xl font-semibold tracking-tight">이용약관</h1>
        <p className="mt-2 text-sm text-black/50">최종 수정일: 2025년 1월 1일</p>

        <div className="prose prose-neutral mt-10 max-w-none">
          <section className="mt-8">
            <h2 className="text-xl font-semibold">제1조 (목적)</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              본 약관은 RoomAI(이하 &quot;서비스&quot;)가 제공하는 AI 홈스테이징 이미지 생성 서비스의 이용과 관련하여
              서비스와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">제2조 (정의)</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li>&quot;서비스&quot;란 RoomAI가 제공하는 AI 기반 홈스테이징 이미지 생성 서비스를 말합니다.</li>
              <li>&quot;이용자&quot;란 본 약관에 따라 서비스를 이용하는 회원 및 비회원을 말합니다.</li>
              <li>&quot;생성 이미지&quot;란 이용자가 업로드한 사진을 기반으로 AI가 생성한 홈스테이징 이미지를 말합니다.</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">제3조 (서비스 이용)</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li>서비스는 부동산 매물 홍보 목적의 이미지 생성을 위해 제공됩니다.</li>
              <li>생성된 이미지는 실제 인테리어와 다를 수 있으며, 참고용으로만 사용해야 합니다.</li>
              <li>이용자는 생성된 이미지를 상업적 목적(매물 광고 등)으로 자유롭게 사용할 수 있습니다.</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">제4조 (이용자의 의무)</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li>이용자는 타인의 저작권을 침해하는 이미지를 업로드해서는 안 됩니다.</li>
              <li>이용자는 불법적인 목적으로 서비스를 이용해서는 안 됩니다.</li>
              <li>이용자는 서비스의 정상적인 운영을 방해하는 행위를 해서는 안 됩니다.</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">제5조 (면책조항)</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-black/70">
              <li>서비스는 AI 기술의 특성상 생성 결과의 정확성을 보장하지 않습니다.</li>
              <li>천재지변, 시스템 장애 등 불가항력으로 인한 서비스 중단에 대해 책임지지 않습니다.</li>
              <li>이용자가 생성 이미지를 사용하여 발생한 분쟁에 대해 서비스는 책임지지 않습니다.</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">제6조 (약관의 변경)</h2>
            <p className="mt-3 leading-relaxed text-black/70">
              서비스는 필요한 경우 약관을 변경할 수 있으며, 변경된 약관은 서비스 내 공지를 통해 효력이 발생합니다.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">부칙</h2>
            <p className="mt-3 leading-relaxed text-black/70">본 약관은 2025년 1월 1일부터 시행됩니다.</p>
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

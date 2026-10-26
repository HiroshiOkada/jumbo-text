"use client";

import dynamic from "next/dynamic";

const Loupe = dynamic(() => import("@/components/loupe").then((mod) => mod.Loupe), {
  ssr: false,
  loading: () => <LoupeFallback />,
});

export default function Home() {
  return <Loupe />;
}

function LoupeFallback() {
  return (
    <div className="min-h-full bg-[#e6dfd1] text-[#1c1915]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 sm:px-6 sm:py-8">
        <div className="flex items-center gap-3">
          <span className="h-7 w-1.5 bg-[#c23b3b]" aria-hidden />
          <p className="text-2xl font-semibold tracking-tight sm:text-3xl">文字ルーペ</p>
        </div>
        <p className="text-sm text-[#5e574e]">表示を準備しています。</p>
      </div>
    </div>
  );
}

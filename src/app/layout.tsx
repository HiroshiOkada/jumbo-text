import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_JP, Noto_Serif_JP, Shippori_Mincho, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif_JP({
  subsets: ["latin"],
  display: "block",
  variable: "--font-mincho",
  preload: false,
  adjustFontFallback: false,
});

const shippori = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "block",
  variable: "--font-shippori",
  preload: false,
  adjustFontFallback: false,
});

const notoSans = Noto_Sans_JP({
  subsets: ["latin"],
  display: "block",
  variable: "--font-gothic",
  preload: false,
  adjustFontFallback: false,
});

const zenMaru = Zen_Maru_Gothic({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  display: "block",
  variable: "--font-maru",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "文字ルーペ",
  description: "入力した文字を大きく表示して、漢字の細部を確かめる。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerif.variable} ${shippori.variable} ${notoSans.variable} ${zenMaru.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

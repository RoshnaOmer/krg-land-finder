import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "دۆزینەوەی ناوی زەوی فەرمانبەران | KRG Employee Land Finder",
  description:
    "گەڕانی خێرا بەدوای ناوی فەرمانبەران و خانەنشینان لە لیستە بڵاوکراوەکانی دابەشکردنی زەوی لە هەرێمی کوردستان لەگەڵ نەخشەی نزیککراوەی کەرتەکان و لینکی سەرچاوە فەرمییەکان.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ckb"
      dir="rtl"
      className={`${inter.variable} ${notoArabic.variable}`}
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

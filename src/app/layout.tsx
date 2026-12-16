import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-config";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sereva — Ruang kerja fokus berbasis energi",
  description:
    "Atur prioritas tugas sesuai energi mental, jaga ritme dengan jeda somatik, urai kewalahan lewat CBT, dan pantau risiko burnout di browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col bg-canvas text-ink selection:bg-sage-tint selection:text-ink"
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

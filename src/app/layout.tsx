import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-config";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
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
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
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

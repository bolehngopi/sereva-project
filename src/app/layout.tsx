import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sereva | Ruang Kerja Fokus & Kesejahteraan Digital",
  description:
    "Kelola energi mental, tuntaskan tugas penting, redakan stres layar lewat refleksi CBT, dan cegah burnout dalam satu ruang kerja web yang tenang.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-canvas text-ink selection:bg-sage-tint selection:text-ink"
      >
        {children}
      </body>
    </html>
  );
}

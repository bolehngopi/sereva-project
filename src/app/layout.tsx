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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
  ),
  title: {
    default: "Sereva — Ruang Kerja Fokus Berbasis Energi",
    template: "%s | Sereva",
  },
  description:
    "Atur prioritas tugas sesuai energi mental, jaga ritme dengan jeda somatik, urai kewalahan lewat CBT, dan pantau risiko burnout di browser.",
  applicationName: "Sereva",
  keywords: [
    "sereva",
    "perencana berbasis energi",
    "fokus",
    "produktivitas",
    "kesejahteraan digital",
    "burnout",
    "CBT",
    "timer fokus",
  ],
  authors: [{ name: "Sereva" }],
  creator: "Sereva",
  publisher: "Sereva",
  category: "productivity",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Sereva",
    title: "Sereva — Ruang Kerja Fokus Berbasis Energi",
    description:
      "Atur pekerjaan mengikuti ritme energi, fokus tanpa distraksi, dan istirahat dengan jeda somatik.",
    images: [
      {
        url: "/images/sereva-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Sereva — Ruang kerja fokus berbasis energi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sereva — Ruang Kerja Fokus Berbasis Energi",
    description:
      "Atur pekerjaan mengikuti ritme energi, fokus tanpa distraksi, dan istirahat dengan jeda somatik.",
    images: ["/images/sereva-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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

import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InteractiveLanding } from "@/components/landing/interactive-landing";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Ruang Kerja Fokus Berbasis Energi",
  description:
    "Sereva membantu mengatur tugas berdasarkan energi mental, menjalani sesi fokus, melakukan jeda somatik, dan memantau risiko burnout.",
  alternates: {
    canonical: "/",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Sereva",
  url: "/",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Web",
  description:
    "Ruang kerja digital untuk mengatur tugas berdasarkan energi, fokus mendalam, jeda somatik, refleksi CBT, dan analitik burnout.",
  inLanguage: "id-ID",
  image: "/images/sereva-hero.jpg",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "IDR",
  },
};

async function HomeWithSession() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/workspace");
  }

  return (
    <InteractiveLanding
      isLoggedIn={false}
    />
  );
}

export default function Home() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  const pageStructuredData = {
    ...structuredData,
    url: baseUrl,
    image: `${baseUrl}/images/sereva-hero.jpg`,
  };

  return (
    <div id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageStructuredData) }}
      />
      <Suspense fallback={<InteractiveLanding isLoggedIn={false} />}>
        <HomeWithSession />
      </Suspense>
    </div>
  );
}

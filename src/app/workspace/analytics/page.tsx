import type { Metadata } from "next";
import { BurnoutAnalyticsDashboard } from "@/components/analytics/burnout-analytics-dashboard";

export const metadata: Metadata = {
  title: "Analitik Burnout & Fokus — Sereva",
  description:
    "Pantau rasio fokus vs. istirahat, tren energi mental 7 hari, pemicu stres, dan deteksi dini risiko burnout.",
};

export default function AnalyticsPage() {
  return <BurnoutAnalyticsDashboard />;
}

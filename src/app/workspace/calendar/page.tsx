import type { Metadata } from "next";
import { CalendarWorkspace } from "@/components/calendar/calendar-workspace";

export const metadata: Metadata = {
  title: "Kalender — Sereva",
  description: "Kelola tanggal dan jadwal tugas Sereva.",
};

export default function CalendarPage() {
  return <CalendarWorkspace />;
}

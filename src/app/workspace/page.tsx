import type { Metadata } from "next";
import { EnergyPlannerWorkspace } from "@/components/planner/energy-planner-workspace";

export const metadata: Metadata = {
  title: "Perencana Energi — Sereva",
  description: "Perencana Tugas & Jeda Pemulihan Berbasis Energi Mental",
};

export default function WorkspacePlannerPage() {
  return <EnergyPlannerWorkspace />;
}

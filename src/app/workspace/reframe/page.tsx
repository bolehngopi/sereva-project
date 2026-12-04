import type { Metadata } from "next";
import { CbtReframeWorkspace } from "@/components/reframe/cbt-reframe-workspace";

export const metadata: Metadata = {
  title: "Refleksi CBT Mikro — Sereva",
  description:
    "Refleksi kognitif berbasis CBT untuk meredakan stres digital dan mengubahnya menjadi aksi mikro.",
};

export default function ReframePage() {
  return <CbtReframeWorkspace />;
}

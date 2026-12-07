import type { Metadata } from "next";
import { MethodologyDesigner } from "@/components/methodology-designer";

export const metadata: Metadata = { title: "Methodology Designer" };

export default function Page() {
  return <MethodologyDesigner />;
}

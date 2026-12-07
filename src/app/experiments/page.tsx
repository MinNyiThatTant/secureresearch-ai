import type { Metadata } from "next";
import { Experiments } from "@/components/experiments";

export const metadata: Metadata = { title: "Experiment & Results" };

export default function Page() {
  return <Experiments />;
}

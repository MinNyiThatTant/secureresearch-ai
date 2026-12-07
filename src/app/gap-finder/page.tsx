import type { Metadata } from "next";
import { GapFinder } from "@/components/gap-finder";

export const metadata: Metadata = { title: "Research Gap Finder" };

export default function Page() {
  return <GapFinder />;
}

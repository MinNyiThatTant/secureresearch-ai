import type { Metadata } from "next";
import { MyanmarOpportunities } from "@/components/myanmar";

export const metadata: Metadata = { title: "Myanmar Research Opportunities" };

export default function Page() {
  return <MyanmarOpportunities />;
}

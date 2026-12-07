import type { Metadata } from "next";
import { ContributionLab } from "@/components/contribution-lab";

export const metadata: Metadata = { title: "Contribution Lab" };

export default function Page() {
  return <ContributionLab />;
}

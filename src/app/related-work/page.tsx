import type { Metadata } from "next";
import { RelatedWorkExplorer } from "@/components/related-work";

export const metadata: Metadata = { title: "Related Work Explorer" };

export default function Page() {
  return <RelatedWorkExplorer />;
}

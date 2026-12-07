import type { Metadata } from "next";
import { IdeaGenerator } from "@/components/idea-generator";

export const metadata: Metadata = { title: "Research Idea Generator" };

export default function Page() {
  return <IdeaGenerator />;
}

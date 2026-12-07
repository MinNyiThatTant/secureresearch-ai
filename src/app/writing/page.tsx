import type { Metadata } from "next";
import { PaperWritingStudio } from "@/components/writing-studio";

export const metadata: Metadata = { title: "Paper Writing Studio" };

export default function Page() {
  return <PaperWritingStudio />;
}

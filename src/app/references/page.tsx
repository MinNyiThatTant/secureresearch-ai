import type { Metadata } from "next";
import { ReferencesManager } from "@/components/references-manager";

export const metadata: Metadata = { title: "References Manager" };

export default function Page() {
  return <ReferencesManager />;
}

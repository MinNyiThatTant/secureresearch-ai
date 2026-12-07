import type { Metadata } from "next";
import { ImplementationLab } from "@/components/implementation-lab";

export const metadata: Metadata = { title: "Implementation Lab" };

export default function Page() {
  return <ImplementationLab />;
}

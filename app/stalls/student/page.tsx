import type { Metadata } from "next";
import StallRegistration from "@/components/StallRegistration";

export const metadata: Metadata = { title: "Student stall registration" };
export const dynamic = "force-dynamic";

export default function StudentStall() {
  return <StallRegistration type="student" />;
}

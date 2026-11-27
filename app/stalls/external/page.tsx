import type { Metadata } from "next";
import StallRegistration from "@/components/StallRegistration";

export const metadata: Metadata = { title: "External stall registration" };
export const dynamic = "force-dynamic";

export default function ExternalStall() {
  return <StallRegistration type="external" />;
}

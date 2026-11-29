import { redirect } from "next/navigation";

// Old link: the form now lives on /stalls with the type preselected.
export default function ExternalStall() {
  redirect("/stalls?type=external");
}

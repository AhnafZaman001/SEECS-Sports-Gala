// Road to the gala, shown on the home page. When a date is announced, set `iso` (YYYY-MM-DD)
// and `date` (how it reads on the page); the countdown strip picks up the next dated milestone.
export type Milestone = { title: string; iso?: string; date: string; text: string };

export const ROADMAP: Milestone[] = [
  { title: "Stall outreach", iso: "2026-11-30", date: "Mon 30 Nov 2026", text: "Organizers start reaching out to student and external stalls." },
  { title: "Stall registration closes", date: "TBA", text: "Last day to register and send payment proof." },
  { title: "Pre-gala", date: "TBA", text: "Warm-up events and announcements before the gala." },
  { title: "Gala days", date: "TBA", text: "Matches, stalls and the crowd." },
  { title: "Results", date: "TBA", text: "Final scores and winners, live on Sportron." },
];

// Today's date in Pakistan as YYYY-MM-DD.
const todayPk = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

// Next milestone dated today or later, with whole days to go.
export function nextMilestone() {
  const today = todayPk();
  const m = ROADMAP.find((x) => x.iso && x.iso >= today);
  if (!m?.iso) return null;
  const days = Math.round((Date.parse(m.iso) - Date.parse(today)) / 86_400_000);
  return { ...m, days };
}

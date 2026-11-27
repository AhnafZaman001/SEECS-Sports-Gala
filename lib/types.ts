export type StallType = "student" | "external";
export type Status = "pending" | "approved" | "rejected";

export type Settings = {
  registration_open: boolean;
  student_fee: number | null;
  external_fee: number | null;
  bank_name: string;
  account_title: string;
  account_number: string;
  payment_note: string;
  sportron_teams_url: string;
  sportron_schedule_url: string;
  sportron_results_url: string;
};

export type Application = {
  id: string;
  reference_code: string;
  stall_type: StallType;
  stall_name: string;
  owner_name: string;
  phone: string;
  email: string;
  category: string;
  description: string;
  cms_id: string | null;
  batch: string | null;
  cnic: string | null;
  proof_path: string;
  status: Status;
  admin_note: string;
  created_at: string;
  reviewed_by: string | null;
};

export const CATEGORIES = ["Food", "Drinks", "Merchandise", "Games", "Other"] as const;

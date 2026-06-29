export type UserRole = "member" | "admin";
export type PracticeType = "kids" | "adults" | "special";
export type PracticeStatus = "scheduled" | "cancelled" | "completed";
export type RecurrenceType = "none" | "weekly";
export type NotificationChannel = "email" | "sms";
export type NotificationEvent =
  | "created"
  | "cancelled"
  | "updated"
  | "reminder_24h";

export interface DbUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  notify_email: boolean;
  notify_sms: boolean;
  created_at: string;
}

export interface DbLocation {
  id: string;
  name: string;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface DbSensei {
  id: string;
  name: string;
  rank: string | null;
  notes: string | null;
  created_at: string;
}

export interface DbPractice {
  id: string;
  title: string;
  type: PracticeType;
  start_time: string;
  end_time: string;
  location_id: string | null;
  capacity: number | null;
  description: string | null;
  status: PracticeStatus;
  recurrence: RecurrenceType;
  recurrence_parent_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbPracticeSensei {
  practice_id: string;
  sensei_id: string;
}

export interface DbAttendance {
  id: string;
  practice_id: string;
  user_id: string;
  confirmed_at: string;
}

export interface DbNotification {
  id: string;
  user_id: string;
  practice_id: string | null;
  channel: NotificationChannel;
  event: NotificationEvent;
  subject: string | null;
  body: string | null;
  status: string;
  sent_at: string;
}

export interface PracticeWithRelations extends DbPractice {
  location: DbLocation | null;
  senseis: DbSensei[];
  attendance: { user: Pick<DbUser, "id" | "name"> }[];
}

export interface User {
  id: number;
  email: string;
  consentGiven: boolean;
  workHoursStart: string;
  workHoursEnd: string;
  trackingPaused: boolean;
}

export interface WeeklyTotal {
  id: number;
  weekStartDate: string;
  meetingMinutes: number;
  afterHoursMinutes: number;
  workloadScore: number;
}

export interface CheckIn {
  id?: number;
  date: string;
  energyLevel: "Low" | "OK" | "High";
  note?: string;
}

export interface Nudge {
  message: string;
  severity: "info" | "warning" | "critical";
}
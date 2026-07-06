export interface Lead {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  highSchool: string;
  yearOfBirth: string;
  province: string;
  notes?: string;
  createdAt: string;
  status: "new" | "contacted" | "enrolled" | "cancelled";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface DashboardStats {
  totalLeads: number;
  newCount: number;
  contactedCount: number;
  enrolledCount: number;
  cancelledCount: number;
  schoolBreakdown: { name: string; count: number }[];
  provinceBreakdown: { name: string; count: number }[];
  timelineData: { date: string; count: number }[];
}

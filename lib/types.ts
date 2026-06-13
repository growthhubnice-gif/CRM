export type ViewerProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
};

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  status: string;
  notes: string;
  assignedTo?: string;
  assignedToName?: string;
};

export type Meeting = {
  id: string;
  title: string;
  meetingDate: string;
  meetingType: string;
  status: string;
  notes: string;
  contactName: string;
  company: string;
  employeeName: string;
};

export type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
  phone?: string;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  attendanceDate: string;
  loginTime: string | null;
  logoutTime: string | null;
  totalMinutes: number | null;
};

export type AttendanceSummary = {
  userId: string | null;
  employeeId: string | null;
  employeeName: string | null;
  employeeEmail: string | null;
  attendanceDate: string;
  firstLogin: string | null;
  lastLogout: string | null;
  totalMinutes: number | null;
  sessions: number;
};

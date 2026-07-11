export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  department?: string;
  position?: string;
  phone?: string;
  status?: string;
  hireDate?: string;
  avatar?: string;
}

export interface Employee {
  ID: number;
  FirstName: string;
  LastName: string;
  Email: string;
  Phone: string;
  Department: string;
  Position: string;
  Status: string;
  HireDate: string;
  BaseSalary: number;
  EmployeeId?: string;
  RfidCardID?: string;
}

export interface Attendance {
  ID: number;
  EmployeeID: string;
  EntryTime: string;
  ExitTime?: string;
  TotalHours?: string;
  Location?: {
    latitude: number;
    longitude: number;
  };
  Status: string;
}

export interface LeaveRequest {
  RequestID: number;
  EmployeeID: string;
  FirstName: string;
  LastName: string;
  LeaveType: string;
  StartDate: string;
  EndDate: string;
  LeaveRequestStatus: 'Pending' | 'Approved' | 'Rejected';
  Reason?: string;
  CreatedAt: string;
}

export interface LeaveType {
  ID: number;
  Name: string;
  DaysAllowed: number;
  Description?: string;
}

export interface Shift {
  ID: number;
  ShiftName: string;
  StartTime: string;
  EndTime: string;
  Description?: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  employeeCount: number;
  todayPresent: number;
  onLeave: number;
  lateArrivals: number;
  recentActivities: RecentActivity[];
  upcomingEvents: UpcomingEvent[];
}

export interface RecentActivity {
  type: 'entry' | 'exit';
  employeeName: string;
  department: string;
  time: string;
}

export interface UpcomingEvent {
  type: 'leave' | 'holiday' | 'birthday';
  title: string;
  description: string;
  date: string;
  daysLeft: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

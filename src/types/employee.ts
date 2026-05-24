export type EmployeeRole = "employee" | "admin";

export type EmployeeSession = {
  employeeId: string;
  name: string;
  phoneNumber: string;
  email?: string;
  role: EmployeeRole;
  shiftStartTime: string;
};

export type GeoPoint = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};

export type AttendanceStatus = "ON_TIME" | "LATE";

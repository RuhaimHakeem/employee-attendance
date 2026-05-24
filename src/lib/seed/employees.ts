import type { EmployeeRole } from "../../types/employee";

export type SeedEmployee = {
  name: string;
  phoneNumber: string;
  email?: string;
  password: string;
  role: EmployeeRole;
  shiftStartTime: string;
};

export const seedEmployees: SeedEmployee[] = [
  {
    name: "Ruzaik",
    phoneNumber: "0767850860",
    email: "admin@example.com",
    password: "ruzaikpass123",
    role: "admin",
    shiftStartTime: "09:00",
  },
  {
    name: "Shar",
    phoneNumber: "0778470480",
    email: "employee.one@example.com",
    password: "sharpass123",
    role: "employee",
    shiftStartTime: "09:00",
  },
  {
    name: "Kashif",
    phoneNumber: "0757389870",
    email: "employee.two@example.com",
    password: "kashifpass123",
    role: "employee",
    shiftStartTime: "09:00",
  },
];

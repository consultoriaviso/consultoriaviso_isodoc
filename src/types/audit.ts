
export type AuditType = "internal" | "external";
export type AuditPriority = "low" | "medium" | "high";
export type RecurrenceType = "none" | "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
export type AuditStatus = "scheduled" | "in-progress" | "completed" | "cancelled";

export interface Auditor {
  id: string;
  name: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    zipCode: string;
    state: string;
  };
  cpf: string;
  phone: string;
  email: string;
  specialty: string[]; // Changed from specialties to specialty
  bankInfo: {
    bank: string;
    agency: string;
    account: string;
    pix: string;
  };
}

export interface Audit {
  id?: string;
  name: string;
  location: string;
  type: AuditType;
  priority: AuditPriority;
  startDate: string;
  endDate?: string;
  auditorIds: string[];
  locationDescription?: string;
  notifyEmails?: string[];
  recurrence: RecurrenceType;
  alertDays: number;
  status?: "scheduled" | "in-progress" | "completed" | "cancelled";
}

export interface AuditResult {
  id: string;
  auditId: string;
  findings: string;
  date: string;
  auditorId: string;
  status: string;
  documentIds?: string[];
}

export type NonConformitySeverity = "minor" | "major" | "critical";

export interface NonConformity {
  id: string;
  auditId: string;
  description: string;
  severity: NonConformitySeverity;
  responsible?: string;
  dueDate?: string;
  status: string;
}

export interface Improvement {
  id: string;
  auditId: string;
  description: string;
  responsible?: string;
  dueDate?: string;
  status: string;
}

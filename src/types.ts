export type UserRole = 'super_admin' | 'loan_provider' | 'collector' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  providerId?: string;
}

export type LoanType = 'fixed_rate' | 'long_term';
export type LoanStatus = 'pending' | 'active' | 'rescheduled' | 'completed' | 'rejected' | 'overdue';

export interface Loan {
  id: string;
  customerId: string;
  customerName: string;
  providerId: string;
  collectorId?: string;
  type: LoanType;
  amount: number;
  interestRate: number;
  durationMonths: number;
  status: LoanStatus;
  remainingBalance: number;
  startDate: string;
  nextDueDate: string;
  riskScore: number;
  installmentsTotal: number;
  installmentsPaid: number;
}

export type PaymentType = 'cash' | 'check';
export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface Payment {
  id: string;
  loanId: string;
  collectorId: string;
  amount: number;
  paymentType: PaymentType;
  checkDetails?: {
    checkNumber: string;
    bankName: string;
    checkDate: string;
  };
  status: PaymentStatus;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  timestamp: string;
  details: string;
}

export interface AICommandResponse {
  intent: string;
  params: any;
  message: string;
}

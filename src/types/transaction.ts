import { CurrencyCode } from './common';

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER'
  | 'AIRTIME'
  | 'DATA'
  | 'ELECTRICITY'
  | 'BILL_PAYMENT'
  | 'LOAN_DISBURSEMENT'
  | 'LOAN_REPAYMENT'
  | 'INVESTMENT'
  | 'P2P_AGENT_WITHDRAWAL';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  title: string;
  subtitle?: string;
  amount: number;
  currency: CurrencyCode;
  fee?: number;
  status: TransactionStatus;
  createdAt: string;
  recipient?: string;
  sender?: string;
  metadata?: Record<string, any>;
}

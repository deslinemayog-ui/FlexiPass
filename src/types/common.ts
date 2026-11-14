export type CurrencyCode = 'ZAR' | 'USD';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    status?: number;
  };
}

export type StatusState = 'idle' | 'loading' | 'succeeded' | 'failed';

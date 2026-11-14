export type UserRole = 'USER' | 'ADMIN' | 'OFFICIAL' | 'SUPER_ADMIN';

export interface UserProfile {
  id: string;
  accountNumber: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  kycLevel: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3';
  kycStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
  idNumber: string;
  idType?: 'NATIONAL_ID' | 'PASSPORT' | 'DRIVERS_LICENSE';
  issuingCountry?: string;
  issuingCountryCode?: string;
  idDocumentUrl?: string;
  idDocumentName?: string;
  pin?: string;
  isBiometricsEnabled: boolean;
  isPinSet: boolean;
  createdAt: string;
  gender?: string;
  legalFirstName?: string;
  legalLastName?: string;
  balances?: any[];
  isAccountOnHold?: boolean;
  accountHoldReason?: string;
  notificationToken?: string;
  role?: UserRole;
  country?: string;
  fname?: string;
  phoneNumber?: string;
  // FlexiPass emergency travel document properties
  flexiPassActive?: boolean;
  flexiHostCountry?: string;
  flexiPassExpireDate?: number;
  flexiPassAmount?: number;
  flexiPassCycle?: number;
  flexiActivationDate?: number;
  flexiPassNumber?: string;
  flexiAddress?: {
    address?: string;
    city?: string;
    province?: string;
    country?: string;
    postalCode?: string;
  };
  flexiVisitReason?: string;
  flexiHomeAddress?: string;
  flexiIsWorking?: boolean;
  flexiWorkAddress?: string;
  flexiWorkEmail?: string;
  flexiWorkPhone?: string;
  travelHistory?: TravelHistoryEvent[];
  kycCertificate?: KycCertificate;
  kycDocumentDetails?: {
    extractedName?: string;
    documentType?: string;
    documentNumber?: string;
    documentImageUri?: string;
    documentBase64?: string;
    mimeType?: string;
    isVerified?: boolean;
    verificationMessage?: string;
    idType?: 'NATIONAL_ID' | 'PASSPORT' | 'DRIVERS_LICENSE';
    idNumber?: string;
    issuingCountry?: string;
  };
}

export interface TravelHistoryEvent {
  id: string;
  timestamp: string;
  country: string;
  checkpointName: string;
  direction: 'INGRESS' | 'EGRESS' | 'TRANSIT';
  officerBadge: string;
  status: 'APPROVED' | 'INSPECTED' | 'TRANSIT';
  notes?: string;
}

export interface WantedPersonItem {
  id: string;
  fullName: string;
  alias?: string;
  passNumber?: string;
  countryOfOrigin: string;
  photoUrl?: string;
  warrantNo: string;
  reason: string;
  threatLevel: 'RED_NOTICE' | 'HIGH_ALERT' | 'WARRANT';
  issuingAuthority: string;
  dateFlagged: string;
  status: 'ACTIVE' | 'RESOLVED';
}

export interface KycCertificate {
  certificateId: string;
  verifiedAt: string;
  kycLevel: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3';
  facialMatchScore: number;
  livenessConfidence: number;
  aiAgentReviewer: string;
  verificationHash: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  phoneOrAccount: string;
  type?: string;
  country?: string;
}

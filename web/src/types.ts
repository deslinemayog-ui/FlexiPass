export type ThreatLevel = 'CLEAR' | 'WATCHLIST' | 'OVERSTAY' | 'WANTED';

export type CheckpointType = 'LAND_PORT' | 'INTERNATIONAL_AIRPORT' | 'MARITIME_SEAPORT';

export type ClearanceStatus = 'ACTIVE' | 'EXPIRING_SOON' | 'OVERSTAYED' | 'REVOKED' | 'WANTED';

export interface WantedNotice {
  warrantNo: string;
  flaggedBy: string;
  reason: string;
  dateFlagged: string;
  threatTier: 'TIER_1_CRITICAL' | 'TIER_2_HIGH' | 'TIER_3_ELEVATED';
  issuingDepartment: string;
  instructions: string;
  active: boolean;
}

export interface TransitEvent {
  id: string;
  timestamp: string;
  checkpointName: string;
  direction: 'INGRESS' | 'EGRESS';
  officerBadge: string;
  status: 'APPROVED' | 'DETAINED' | 'FLAGGED';
  notes?: string;
}

export interface LocationPing {
  lat: number;
  lng: number;
  city: string;
  province: string;
  lastPinged: string;
  speedKmh: number;
  headingDeg: number;
  batteryLevel: number;
  proximityToBorderKm: number;
  nearestBorderName: string;
}

export interface PassholderUser {
  id: string;
  fullName: string;
  legalFirstName: string;
  legalLastName: string;
  gender?: string;
  flexiPassNumber: string;
  flexiPassActive: boolean;
  flexiPassExpireDate: number;
  flexiHostCountry: string;
  issuingCountry: string;
  countryFlag: string;
  idType: string;
  idNumber: string;
  kycStatus: string;
  kycPhotoUrl?: string;
  threatLevel: ThreatLevel;
  location: LocationPing;
  wantedNotice?: WantedNotice;
  transitHistory: TransitEvent[];
  phoneNumber?: string;
  biometricScore: number;
  daysRemaining: number;
}

export interface BorderCheckpoint {
  id: string;
  name: string;
  code: string;
  type: CheckpointType;
  country: string;
  neighborCountry: string;
  activeOfficers: number;
  status: 'OPERATIONAL' | 'HEIGHTENED_ALERT' | 'CONGESTION';
  todayIngress: number;
  todayEgress: number;
  coordinates: { lat: number; lng: number };
}

export interface BorderCrossingLog {
  id: string;
  userId: string;
  userName: string;
  flexiPassNumber: string;
  checkpointId: string;
  checkpointName: string;
  direction: 'INGRESS' | 'EGRESS';
  timestamp: string;
  status: 'CLEARED' | 'INTERCEPTED' | 'WARNING';
  officerBadge: string;
  officerName: string;
  idType: string;
  threatLevel: ThreatLevel;
}

export interface AdminOfficial {
  id: string;
  name: string;
  email: string;
  badgeNumber: string;
  rank: 'DIRECTOR_GENERAL' | 'CHIEF_IMMIGRATION_OFFICER' | 'BORDER_SURVEILLANCE_LEAD' | 'INTELLIGENCE_ANALYST' | 'INSPECTION_OFFICER';
  department: string;
  clearanceLevel: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5_DEFCON';
  assignedPort: string;
  status: 'ON_DUTY' | 'STANDBY' | 'SUSPENDED';
  joinedDate: string;
  avatarColor: string;
}

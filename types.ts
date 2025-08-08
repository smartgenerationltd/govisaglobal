export interface Source {
  uri: string;
  title: string;
}

export interface VisaInfo {
  nationality: string;
  destination: string;
  visaExemption: string | null;
  eVisaAvailable: boolean;
  eVisaDetails: string | null;
  visaOnArrivalAvailable: boolean;
  visaOnArrivalDetails: string | null;
  visaType: string;
  processingTime: string;
  cost: string;
  visaValidity: string;
  allowedEntries: string;
  requirements: string[];
  embassyDetails: {
    name: string;
    address: string;
    phone: string;
    email: string;
    website: string;
  };
  applicationTips: string[];
  faqs: { question: string; answer: string }[];
  sources?: Source[];
}

export interface ChecklistItem {
  id: number;
  text: string;
  completed: boolean;
}

export interface Country {
  name: string;
  code: string;
}

export interface SampleVisaDetails {
    requirements: string[];
    cost: string;
    processingTime: string;
    embassyDetails: {
        name: string;
        address: string;
        phone: string;
        email: string;
        website: string;
    };
}

export interface SampleVisaData {
    [country: string]: {
        [visaType: string]: SampleVisaDetails;
    };
}

export type UserRole = 'standard' | 'premium' | 'admin';

export interface User {
  id: number;
  email: string;
  password?: string;
  role: UserRole;
  credits?: number;
}

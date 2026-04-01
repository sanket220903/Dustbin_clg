export interface Dustbin {
  id: string;
  label: string;
  level: number; // 0-100 percentage
  lastUpdated?: string;
  isConnected?: boolean;
}

export interface Floor {
  floor_no: number;
  name: string;
  master_esp32: string;
  esp32_status: 'online' | 'offline';
  dustbins: Dustbin[];
}

export interface CompanyData {
  id: string;
  company: string;
  floors: Floor[];
}

export interface User {
  id: string;
  companyId: string;
  email: string;
  companyName: string;
}

export type FillLevelStatus = 'green' | 'yellow' | 'red';

export const getFillLevelStatus = (level: number): FillLevelStatus => {
  if (level <= 50) return 'green';
  if (level <= 80) return 'yellow';
  return 'red';
};

export const getFillLevelLabel = (status: FillLevelStatus): string => {
  switch (status) {
    case 'green': return 'Normal';
    case 'yellow': return 'Moderate';
    case 'red': return 'Critical';
  }
};

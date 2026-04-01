import { CompanyData, User } from '@/types/waste';

// Mock users for authentication
export const mockUsers: User[] = [
  {
    id: 'user-1',
    companyId: 'company-xyz',
    email: 'admin@xyzpvt.com',
    companyName: 'XYZ Pvt Ltd',
  },
  {
    id: 'user-2',
    companyId: 'company-abc',
    email: 'admin@abccorp.com',
    companyName: 'ABC Corporation',
  },
];

// Mock company data
export const mockCompanyData: Record<string, CompanyData> = {
  'company-xyz': {
    id: 'company-xyz',
    company: 'XYZ Pvt Ltd',
    floors: [
      {
        floor_no: 1,
        name: 'Ground Floor',
        master_esp32: 'ESP32_XYZ_GF',
        esp32_status: 'online',
        dustbins: [
          { id: 'BIN_GF_01', label: 'Lobby', level: 35, lastUpdated: '2 mins ago' },
          { id: 'BIN_GF_02', label: 'Reception', level: 90, lastUpdated: '1 min ago' },
          { id: 'BIN_GF_03', label: 'Cafeteria', level: 65, lastUpdated: '5 mins ago' },
          { id: 'BIN_GF_04', label: 'Entrance', level: 22, lastUpdated: '3 mins ago' },
        ],
      },
      {
        floor_no: 2,
        name: 'First Floor',
        master_esp32: 'ESP32_XYZ_1F',
        esp32_status: 'online',
        dustbins: [
          { id: 'BIN_1F_01', label: 'Office A', level: 45, lastUpdated: '4 mins ago' },
          { id: 'BIN_1F_02', label: 'Office B', level: 78, lastUpdated: '2 mins ago' },
          { id: 'BIN_1F_03', label: 'Meeting Room', level: 12, lastUpdated: '10 mins ago' },
          { id: 'BIN_1F_04', label: 'Break Room', level: 85, lastUpdated: '1 min ago' },
          { id: 'BIN_1F_05', label: 'Corridor', level: 55, lastUpdated: '6 mins ago' },
        ],
      },
      {
        floor_no: 3,
        name: 'Second Floor',
        master_esp32: 'ESP32_XYZ_2F',
        esp32_status: 'offline',
        dustbins: [
          { id: 'BIN_2F_01', label: 'Lab Area', level: 95, lastUpdated: '30 secs ago' },
          { id: 'BIN_2F_02', label: 'Server Room', level: 28, lastUpdated: '8 mins ago' },
          { id: 'BIN_2F_03', label: 'Manager Office', level: 40, lastUpdated: '5 mins ago' },
        ],
      },
      {
        floor_no: 4,
        name: 'Third Floor',
        master_esp32: 'ESP32_XYZ_3F',
        esp32_status: 'online',
        dustbins: [
          { id: 'BIN_3F_01', label: 'Conference', level: 100, lastUpdated: 'Just now' },
          { id: 'BIN_3F_02', label: 'Executive Suite', level: 15, lastUpdated: '12 mins ago' },
          { id: 'BIN_3F_03', label: 'Pantry', level: 72, lastUpdated: '3 mins ago' },
          { id: 'BIN_3F_04', label: 'Storage', level: 50, lastUpdated: '7 mins ago' },
        ],
      },
    ],
  },
  'company-abc': {
    id: 'company-abc',
    company: 'ABC Corporation',
    floors: [
      {
        floor_no: 1,
        name: 'Main Floor',
        master_esp32: 'ESP32_ABC_MF',
        esp32_status: 'online',
        dustbins: [
          { id: 'BIN_M_01', label: 'Main Entrance', level: 42, lastUpdated: '4 mins ago' },
          { id: 'BIN_M_02', label: 'Waiting Area', level: 58, lastUpdated: '2 mins ago' },
          { id: 'BIN_M_03', label: 'Kitchen', level: 81, lastUpdated: '1 min ago' },
        ],
      },
      {
        floor_no: 2,
        name: 'Operations',
        master_esp32: 'ESP32_ABC_OP',
        esp32_status: 'online',
        dustbins: [
          { id: 'BIN_O_01', label: 'Workspace A', level: 33, lastUpdated: '5 mins ago' },
          { id: 'BIN_O_02', label: 'Workspace B', level: 67, lastUpdated: '3 mins ago' },
        ],
      },
    ],
  },
};

// Helper function to authenticate
export const authenticateUser = (email: string, password: string): User | null => {
  // For demo purposes, any password works
  const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (user && password.length >= 4) {
    return user;
  }
  return null;
};

// Helper function to get company data
export const getCompanyData = (companyId: string): CompanyData | null => {
  return mockCompanyData[companyId] || null;
};

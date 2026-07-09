export interface User {
  id: string;
  username: string;
  fullName: string;
  createdAt: string;
}

export type MessageType = 'email' | 'sms' | 'whatsapp' | 'job' | 'general' | 'url' | 'screenshot' | 'qrcode';

export interface Analysis {
  id: string;
  userId: string | null;
  text: string;
  type: MessageType;
  riskScore: number;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  explanation: string;
  highlights: string[];
  safeReply?: string;
  safetyTips: string[];
  createdAt: string;
}

export interface DashboardStats {
  totalScans: number;
  averageRisk: number;
  threatCounts: {
    Low: number;
    Medium: number;
    High: number;
    Critical: number;
  };
  typeCounts: {
    email: number;
    sms: number;
    whatsapp: number;
    job: number;
    general: number;
  };
  recentScansTrend: Array<{
    date: string;
    riskScore: number;
    type: MessageType;
  }>;
}

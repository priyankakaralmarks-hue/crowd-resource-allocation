export type UrgencyLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type AllocationStatus = 'Pending' | 'Allocated' | 'Rejected';

export interface ScoreBreakdown {
  votePoints: number;      // Max 50
  urgencyPoints: number;   // Max 30
  timePoints: number;      // Max 20
  explanation: string;
}

export interface ResourceRequest {
  id: string;
  requesterName: string;
  category: string;
  description: string;
  quantity: number;
  urgency: UrgencyLevel;
  submissionDate: string;  // ISO timestamp
  voteCount: number;
  rankingScore: number;    // Calculated 0 - 100
  status: AllocationStatus;
  allocatedAt?: string;
  allocatedResourceId?: string;
  scoreBreakdown: ScoreBreakdown;
}

export interface ResourceItem {
  id: string;
  name: string;
  category: string;
  totalQuantity: number;
  allocatedQuantity: number;
  availableQuantity: number;
  unit: string;
}

export interface SystemStats {
  totalRequests: number;
  totalVotes: number;
  allocatedRequests: number;
  totalResourcesAvailable: number;
  categoryBreakdown: Record<string, number>;
}

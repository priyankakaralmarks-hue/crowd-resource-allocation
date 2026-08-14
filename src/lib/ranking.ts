import { ResourceRequest, UrgencyLevel, ScoreBreakdown } from '@/types';

/**
 * Calculates urgency points based on requested urgency level (Max 30 pts)
 */
export function calculateUrgencyPoints(urgency: UrgencyLevel): number {
  switch (urgency) {
    case 'Critical':
      return 30;
    case 'High':
      return 22.5;
    case 'Medium':
      return 15;
    case 'Low':
      return 7.5;
    default:
      return 10;
  }
}

/**
 * Calculates time priority points based on how long ago the request was submitted (Max 20 pts).
 * Older unfulfilled requests gain priority over time so they are not left behind.
 */
export function calculateTimePoints(submissionDateStr: string): { points: number; timeAgoText: string } {
  const submissionDate = new Date(submissionDateStr);
  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - submissionDate.getTime());
  
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  let timeAgoText = 'Just now';
  if (diffDays > 0) {
    timeAgoText = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else if (diffHours > 0) {
    timeAgoText = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffMinutes > 0) {
    timeAgoText = `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  }

  // Base 4 points immediately upon submission + 4 points per day up to 20 max
  const points = Math.min(20, Math.round(4 + (diffHours / 24) * 4));

  return { points, timeAgoText };
}

/**
 * Calculates community vote points (Max 50 pts).
 * Each vote yields 5 points up to 50 max points.
 */
export function calculateVotePoints(voteCount: number): number {
  return Math.min(50, Math.round(voteCount * 5));
}

/**
 * Computes the transparent ranking score and detailed human-readable explanation breakdown
 */
export function computeRankingScore(
  voteCount: number,
  urgency: UrgencyLevel,
  submissionDateStr: string
): { rankingScore: number; scoreBreakdown: ScoreBreakdown } {
  const votePoints = calculateVotePoints(voteCount);
  const urgencyPoints = calculateUrgencyPoints(urgency);
  const { points: timePoints, timeAgoText } = calculateTimePoints(submissionDateStr);

  const rawTotal = votePoints + urgencyPoints + timePoints;
  const rankingScore = Math.min(100, Math.round(rawTotal * 10) / 10);

  const explanation = `Score Breakdown:
• Community Votes: ${voteCount} votes = ${votePoints} / 50 pts (50% max weight)
• Urgency Level: ${urgency} = ${urgencyPoints} / 30 pts (30% max weight)
• Submission Priority: Submitted ${timeAgoText} = ${timePoints} / 20 pts (20% max weight)
• Total Ranking Score: ${rankingScore} / 100`;

  return {
    rankingScore,
    scoreBreakdown: {
      votePoints,
      urgencyPoints,
      timePoints,
      explanation,
    },
  };
}

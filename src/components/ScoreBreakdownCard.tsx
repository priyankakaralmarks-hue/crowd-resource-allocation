'use client';

import { ScoreBreakdown, UrgencyLevel } from '@/types';
import { ThumbsUp, AlertTriangle, Clock, HelpCircle, Award } from 'lucide-react';
import { UrgencyBadge } from './Badges';

interface ScoreBreakdownCardProps {
  requestTitle: string;
  requesterName: string;
  voteCount: number;
  urgency: UrgencyLevel;
  submissionDate: string;
  rankingScore: number;
  breakdown: ScoreBreakdown;
  compact?: boolean;
}

export function ScoreBreakdownCard({
  requestTitle,
  requesterName,
  voteCount,
  urgency,
  submissionDate,
  rankingScore,
  breakdown,
  compact = false,
}: ScoreBreakdownCardProps) {
  // Format submission date
  const submittedDate = new Date(submissionDate);
  const diffHours = Math.floor((Date.now() - submittedDate.getTime()) / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  const timeText = diffDays > 0 ? `${diffDays} days ago` : `${diffHours} hours ago`;

  if (compact) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-300">Explainable Rank Score:</span>
          <span className="font-bold text-indigo-400 text-sm">{rankingScore} / 100</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-800/80">
          <div className="bg-slate-800/50 p-1.5 rounded-lg">
            <span className="block text-[10px] text-slate-400">Votes (50%)</span>
            <span className="font-semibold text-emerald-400">+{breakdown.votePoints} pts</span>
          </div>
          <div className="bg-slate-800/50 p-1.5 rounded-lg">
            <span className="block text-[10px] text-slate-400">Urgency (30%)</span>
            <span className="font-semibold text-amber-400">+{breakdown.urgencyPoints} pts</span>
          </div>
          <div className="bg-slate-800/50 p-1.5 rounded-lg">
            <span className="block text-[10px] text-slate-400">Time (20%)</span>
            <span className="font-semibold text-cyan-400">+{breakdown.timePoints} pts</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            Ranking Transparency Report
          </span>
          <h4 className="text-base font-bold text-white mt-0.5">{requestTitle}</h4>
          <p className="text-xs text-slate-400">Requested by {requesterName}</p>
        </div>

        <div className="flex items-center space-x-3 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 px-4 py-2.5 rounded-xl border border-indigo-500/30 self-start sm:self-auto">
          <Award className="w-6 h-6 text-indigo-400 animate-pulse" />
          <div>
            <span className="block text-[10px] uppercase font-bold text-indigo-300 tracking-wide">
              Final Score
            </span>
            <span className="text-2xl font-black text-white">{rankingScore}</span>
            <span className="text-xs text-slate-400"> / 100</span>
          </div>
        </div>
      </div>

      {/* Input Factors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <ThumbsUp className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xs text-slate-400">Community Votes</span>
            <span className="text-sm font-bold text-white">{voteCount} votes</span>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xs text-slate-400">Urgency Level</span>
            <div className="mt-0.5"><UrgencyBadge urgency={urgency} /></div>
          </div>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xs text-slate-400">Submission Date</span>
            <span className="text-sm font-bold text-white">{timeText}</span>
          </div>
        </div>
      </div>

      {/* Score Breakdown Progress Meters */}
      <div className="space-y-3 pt-2">
        <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
          <span>Score Breakdown</span>
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
        </h5>

        {/* Vote Factor (50%) */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300 font-medium">1. Community Votes (50% max)</span>
            <span className="text-emerald-400 font-bold">+{breakdown.votePoints} / 50 pts</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${(breakdown.votePoints / 50) * 100}%` }}
            />
          </div>
        </div>

        {/* Urgency Factor (30%) */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300 font-medium">2. Urgency Level (30% max)</span>
            <span className="text-amber-400 font-bold">+{breakdown.urgencyPoints} / 30 pts</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all duration-500"
              style={{ width: `${(breakdown.urgencyPoints / 30) * 100}%` }}
            />
          </div>
        </div>

        {/* Time Factor (20%) */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300 font-medium">3. Submission Priority (20% max)</span>
            <span className="text-cyan-400 font-bold">+{breakdown.timePoints} / 20 pts</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full transition-all duration-500"
              style={{ width: `${(breakdown.timePoints / 20) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Human Readable Explanation Box */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="block text-[10px] text-slate-500 uppercase font-sans font-bold mb-1">
          Automated Audit Trail Explanation
        </span>
        <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-300">{breakdown.explanation}</pre>
      </div>
    </div>
  );
}

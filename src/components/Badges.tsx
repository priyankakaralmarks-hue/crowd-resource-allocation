import { UrgencyLevel, AllocationStatus } from '@/types';
import { AlertCircle, Clock, CheckCircle, XCircle } from 'lucide-react';

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  switch (urgency) {
    case 'Critical':
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
          <span>Critical Urgency</span>
        </span>
      );
    case 'High':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <AlertCircle className="w-3 h-3 text-amber-400" />
          <span>High Urgency</span>
        </span>
      );
    case 'Medium':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
          <span>Medium Urgency</span>
        </span>
      );
    case 'Low':
    default:
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30">
          <span>Low Urgency</span>
        </span>
      );
  }
}

export function StatusBadge({ status }: { status: AllocationStatus }) {
  switch (status) {
    case 'Allocated':
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/10">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Allocated</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
          <span>Rejected</span>
        </span>
      );
    case 'Pending':
    default:
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>Pending Review</span>
        </span>
      );
  }
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PlusCircle, 
  User, 
  Tag, 
  Hash, 
  AlertCircle, 
  FileText, 
  Sparkles, 
  CheckCircle2,
  Calculator
} from 'lucide-react';
import { UrgencyLevel } from '@/types';
import { computeRankingScore } from '@/lib/ranking';

const CATEGORIES = [
  'Laptops & Tech',
  'Food & Nutrition',
  'Medical & First Aid',
  'Books & Supplies',
  'Emergency Housing',
  'Clothing & Goods',
  'Other',
];

const URGENCIES: { level: UrgencyLevel; label: string; desc: string }[] = [
  { level: 'Critical', label: 'Critical (30 pts)', desc: 'Immediate emergency or life-impacting need' },
  { level: 'High', label: 'High (22.5 pts)', desc: 'High priority education or healthcare need' },
  { level: 'Medium', label: 'Medium (15 pts)', desc: 'Important standard resource allocation' },
  { level: 'Low', label: 'Low (7.5 pts)', desc: 'Non-urgent standard request' },
];

export default function SubmitPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    requesterName: '',
    category: CATEGORIES[0],
    quantity: 1,
    urgency: 'High' as UrgencyLevel,
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Compute live estimated starting score (0 votes, current time)
  const scoreEstimate = computeRankingScore(0, formData.urgency, new Date().toISOString());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Input Validation
    if (!formData.requesterName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (formData.quantity < 1) {
      setError('Quantity requested must be at least 1.');
      return;
    }

    if (formData.description.trim().length < 10) {
      setError('Please provide a detailed description (at least 10 characters).');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit resource request.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/vote');
      }, 1800);
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <PlusCircle className="w-4 h-4" />
          <span>Resource Allocation Portal</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">Submit Resource Request</h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Fill out the details below. Once submitted, community members will be able to upvote your request to boost its allocation priority score.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center space-x-3 text-sm">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold block">Request Submitted Successfully!</span>
            <span>Redirecting to the Community Voting page...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center space-x-3 text-sm">
          <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Requester Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Requester Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Elena Rostova"
                  value={formData.requesterName}
                  onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>

            {/* Category & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Resource Category *
                </label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm appearance-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Quantity Requested *
                </label>
                <div className="relative">
                  <Hash className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Urgency Level */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Urgency Level *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {URGENCIES.map((u) => (
                  <button
                    type="button"
                    key={u.level}
                    onClick={() => setFormData({ ...formData, urgency: u.level })}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      formData.urgency === u.level
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-bold text-xs block text-white">{u.label}</span>
                    <span className="text-[11px] text-slate-400 mt-0.5 block">{u.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Reason / Description of Need *
              </label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                <textarea
                  rows={4}
                  required
                  placeholder="Explain why you need this resource and how it will be utilized..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold shadow-xl shadow-indigo-500/25 transition-all text-base flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className="w-5 h-5" />
              <span>{loading ? 'Submitting Request...' : 'Submit Request to Community'}</span>
            </button>
          </form>
        </div>

        {/* Live Score Preview Side Calculator */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl h-fit space-y-6">
          <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Live Score Preview</h3>
              <p className="text-[11px] text-slate-400">Estimated initial ranking score</p>
            </div>
          </div>

          <div className="text-center py-4 bg-slate-950/80 rounded-2xl border border-slate-800">
            <span className="block text-[11px] uppercase font-bold text-slate-400">
              Starting Rank Score
            </span>
            <span className="text-4xl font-black text-indigo-400 my-1 block">
              {scoreEstimate.rankingScore}
            </span>
            <span className="text-xs text-slate-500">out of 100 max points</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <span className="text-slate-400">Community Votes (0 votes)</span>
              <span className="font-bold text-slate-300">+0 pts</span>
            </div>

            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <span className="text-slate-400">Urgency ({formData.urgency})</span>
              <span className="font-bold text-amber-400">+{scoreEstimate.scoreBreakdown.urgencyPoints} pts</span>
            </div>

            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <span className="text-slate-400">Submission Priority (Day 0)</span>
              <span className="font-bold text-cyan-400">+{scoreEstimate.scoreBreakdown.timePoints} pts</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 leading-relaxed">
            💡 <strong>Pro Tip:</strong> Once submitted, share your request with peers! Each upvote adds <strong>+5 points</strong> to your allocation priority score.
          </div>
        </div>
      </div>
    </div>
  );
}

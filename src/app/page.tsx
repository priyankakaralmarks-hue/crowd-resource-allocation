'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldAlert, 
  PlusCircle, 
  Vote, 
  Award, 
  ArrowRight, 
  Users, 
  CheckCircle2, 
  Box, 
  TrendingUp,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { ResourceRequest, SystemStats } from '@/types';
import { UrgencyBadge, StatusBadge } from '@/components/Badges';

export default function HomePage() {
  const [stats, setStats] = useState<SystemStats>({
    totalRequests: 0,
    totalVotes: 0,
    allocatedRequests: 0,
    totalResourcesAvailable: 0,
    categoryBreakdown: {},
  });
  const [topRequests, setTopRequests] = useState<ResourceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, reqsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/requests'),
        ]);

        const statsData = await statsRes.json();
        const reqsData = await reqsRes.json();

        if (statsData.success) {
          setStats(statsData.data);
        }
        if (reqsData.success) {
          setTopRequests(reqsData.data.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 rounded-3xl bg-gradient-to-b from-indigo-950/40 via-slate-900/60 to-slate-950 border border-indigo-500/20 px-6 sm:px-12 text-center shadow-2xl">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 text-xs font-semibold tracking-wide">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Fair & Transparent Allocation Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            Crowd-Sourced Resource Allocation Tool
          </h1>

          <p className="text-slate-300 text-base sm:text-xl leading-relaxed max-w-2xl mx-auto font-normal">
            When critical supplies, laptop grants, or aid are scarce, let community voting and explainable algorithms ensure resources reach those with the greatest urgency.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/submit"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold shadow-lg shadow-indigo-500/30 hover:scale-[1.03] transition-all duration-200 flex items-center justify-center space-x-2 text-base"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Submit Resource Request</span>
            </Link>

            <Link
              href="/vote"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 text-white font-semibold border border-slate-700/80 hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-2 text-base"
            >
              <Vote className="w-5 h-5 text-indigo-400" />
              <span>Vote on Active Requests</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Key System Statistics */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-xl hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Requests</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">
            {loading ? '...' : stats.totalRequests}
          </span>
          <p className="text-xs text-slate-500 mt-1">Submitted by community</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-xl hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Votes</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">
            {loading ? '...' : stats.totalVotes}
          </span>
          <p className="text-xs text-slate-500 mt-1">Community upvotes recorded</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-xl hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Allocated Aid</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-emerald-400">
            {loading ? '...' : stats.allocatedRequests}
          </span>
          <p className="text-xs text-slate-500 mt-1">Requests fulfilled</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-xl hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Available Stock</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <Box className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">
            {loading ? '...' : stats.totalResourcesAvailable}
          </span>
          <p className="text-xs text-slate-500 mt-1">Items ready for allocation</p>
        </div>
      </section>

      {/* How It Works - Transparent Allocation Formula */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            How The Transparent Ranking Formula Works
          </h2>
          <p className="text-sm text-slate-400">
            Every request is ranked dynamically using a 100-point transparent scoring system with no hidden bias.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xl font-bold mb-4">
              50%
            </div>
            <h3 className="text-lg font-bold text-white mb-2">1. Community Upvotes</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              50 points maximum. Community members upvote requests they consider vital. Each valid vote adds +5 points to the total score.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-xl font-bold mb-4">
              30%
            </div>
            <h3 className="text-lg font-bold text-white mb-2">2. Urgency Level</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              30 points maximum. Assigned based on request need level: Critical (30 pts), High (22.5 pts), Medium (15 pts), and Low (7.5 pts).
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-xl font-bold mb-4">
              20%
            </div>
            <h3 className="text-lg font-bold text-white mb-2">3. Submission Priority</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              20 points maximum. Older pending requests earn +4 points per day so that long-waiting individuals are never ignored.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Top Ranked Requests Preview */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Top Priority Requests</h2>
            <p className="text-xs text-slate-400">Current top-ranked items awaiting or receiving resource allocation</p>
          </div>

          <Link
            href="/ranking"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <span>View Full Leaderboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading live leaderboard...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topRequests.map((req, index) => (
              <div
                key={req.id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                      Rank #{index + 1}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white line-clamp-1">
                      {req.category} (x{req.quantity})
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">By {req.requesterName}</p>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {req.description}
                  </p>

                  <div className="pt-2">
                    <UrgencyBadge urgency={req.urgency} />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 text-slate-400">
                    <span>👍 {req.voteCount} votes</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400">Rank Score</span>
                    <span className="text-base font-black text-indigo-400">{req.rankingScore} / 100</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

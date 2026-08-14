'use client';

import { useState, useEffect } from 'react';
import { 
  Vote as VoteIcon, 
  Search, 
  Filter, 
  ThumbsUp, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { ResourceRequest, UrgencyLevel } from '@/types';
import { UrgencyBadge, StatusBadge } from '@/components/Badges';
import { ScoreBreakdownCard } from '@/components/ScoreBreakdownCard';

const CATEGORIES = [
  'All Categories',
  'Laptops & Tech',
  'Food & Nutrition',
  'Medical & First Aid',
  'Books & Supplies',
  'Emergency Housing',
  'Clothing & Goods',
  'Other',
];

export default function VotePage() {
  const [requests, setRequests] = useState<ResourceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('All Urgencies');
  
  // Local storage voter token & set of voted request IDs for duplicate prevention
  const [voterToken, setVoterToken] = useState<string>('');
  const [votedMap, setVotedMap] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null);

  useEffect(() => {
    // Generate or retrieve persistent voter token from local storage
    let token = localStorage.getItem('resourcify_voter_token');
    if (!token) {
      token = `voter_${Math.random().toString(36).substring(2)}_${Date.now()}`;
      localStorage.setItem('resourcify_voter_token', token);
    }
    setVoterToken(token);

    const savedVotes = localStorage.getItem('resourcify_user_votes');
    if (savedVotes) {
      try {
        setVotedMap(JSON.parse(savedVotes));
      } catch (e) {}
    }

    fetchRequests();
  }, []);

  async function fetchRequests() {
    try {
      const res = await fetch('/api/requests');
      const data = await res.json();
      if (data.success) {
        setRequests(data.data);
      }
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleVote(requestId: string) {
    if (votedMap[requestId]) {
      setToastMessage({
        type: 'error',
        text: 'Duplicate Vote Blocked: You have already voted for this request!',
      });
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    try {
      const res = await fetch(`/api/requests/${requestId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voterToken }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setToastMessage({
          type: 'error',
          text: data.error || 'Failed to register vote.',
        });
        setTimeout(() => setToastMessage(null), 3000);
        return;
      }

      // Record vote locally
      const updatedVotedMap = { ...votedMap, [requestId]: true };
      setVotedMap(updatedVotedMap);
      localStorage.setItem('resourcify_user_votes', JSON.stringify(updatedVotedMap));

      // Update in state
      setRequests((prev) =>
        prev
          .map((r) => (r.id === requestId ? data.data : r))
          .sort((a, b) => b.rankingScore - a.rankingScore)
      );

      setToastMessage({
        type: 'success',
        text: 'Upvote counted successfully! Rank score updated.',
      });
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      console.error('Error voting:', err);
    }
  }

  // Filter requests
  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.requesterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Categories' || req.category === selectedCategory;

    const matchesUrgency =
      selectedUrgency === 'All Urgencies' || req.urgency === selectedUrgency;

    return matchesSearch && matchesCategory && matchesUrgency;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-semibold">
          <VoteIcon className="w-4 h-4" />
          <span>Community Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">Community Voting Hub</h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Upvote resource requests to ensure urgent community needs receive highest priority allocation. duplicate vote prevention active.
        </p>
      </div>

      {/* Notification Toast */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl border shadow-2xl flex items-center space-x-3 text-sm transition-all duration-300 ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500 text-rose-200'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, category, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 appearance-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Urgency Filter */}
        <div className="relative">
          <select
            value={selectedUrgency}
            onChange={(e) => setSelectedUrgency(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 appearance-none"
          >
            <option value="All Urgencies">All Urgency Levels</option>
            <option value="Critical">Critical Urgency</option>
            <option value="High">High Urgency</option>
            <option value="Medium">Medium Urgency</option>
            <option value="Low">Low Urgency</option>
          </select>
        </div>
      </div>

      {/* Request Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading active requests...</div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-3xl text-slate-400 space-y-2">
          <p className="font-semibold text-base">No matching requests found</p>
          <p className="text-xs text-slate-500">Try adjusting your search query or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRequests.map((req) => {
            const hasVoted = Boolean(votedMap[req.id]);
            const isExpanded = expandedScoreId === req.id;

            return (
              <div
                key={req.id}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 flex flex-col justify-between hover:border-slate-700/90 transition-all"
              >
                <div className="space-y-4">
                  {/* Category & Status */}
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                      {req.category}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>

                  {/* Title & Quantity */}
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {req.quantity}x {req.category}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Requested by <strong className="text-slate-200">{req.requesterName}</strong>
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
                    "{req.description}"
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <UrgencyBadge urgency={req.urgency} />

                    <button
                      onClick={() => setExpandedScoreId(isExpanded ? null : req.id)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-medium"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{isExpanded ? 'Hide Score Logic' : 'Explain Score'}</span>
                    </button>
                  </div>

                  {/* Expandable Transparent Breakdown Card */}
                  {isExpanded && (
                    <ScoreBreakdownCard
                      requestTitle={`${req.quantity}x ${req.category}`}
                      requesterName={req.requesterName}
                      voteCount={req.voteCount}
                      urgency={req.urgency}
                      submissionDate={req.submissionDate}
                      rankingScore={req.rankingScore}
                      breakdown={req.scoreBreakdown}
                    />
                  )}
                </div>

                {/* Footer Upvote Bar */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500">
                      Community Votes
                    </span>
                    <span className="text-lg font-black text-white">{req.voteCount} Upvotes</span>
                  </div>

                  <button
                    onClick={() => handleVote(req.id)}
                    disabled={hasVoted}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all ${
                      hasVoted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/20 hover:scale-[1.03]'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>{hasVoted ? 'Voted 👍' : 'Upvote Request (+5 pts)'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

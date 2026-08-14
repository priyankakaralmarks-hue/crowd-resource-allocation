'use client';

import { useState, useEffect } from 'react';
import { 
  Award, 
  HelpCircle, 
  CheckCircle, 
  Layers, 
  TrendingUp, 
  BarChart3,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { ResourceRequest, ResourceItem } from '@/types';
import { UrgencyBadge, StatusBadge } from '@/components/Badges';
import { ScoreBreakdownCard } from '@/components/ScoreBreakdownCard';

export default function RankingPage() {
  const [requests, setRequests] = useState<ResourceRequest[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Allocated'>('All');
  const [selectedRequest, setSelectedRequest] = useState<ResourceRequest | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [reqsRes, resRes] = await Promise.all([
        fetch('/api/requests'),
        fetch('/api/resources'),
      ]);

      const reqsData = await reqsRes.json();
      const resData = await resRes.json();

      if (reqsData.success) {
        setRequests(reqsData.data);
        if (reqsData.data.length > 0) {
          setSelectedRequest(reqsData.data[0]);
        }
      }
      if (resData.success) {
        setResources(resData.data);
      }
    } catch (err) {
      console.error('Error loading ranking data:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'Pending') return r.status === 'Pending';
    if (activeTab === 'Allocated') return r.status === 'Allocated';
    return true;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <Award className="w-4 h-4" />
          <span>Transparent Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">Ranked Allocation Dashboard</h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto">
          Explore the real-time resource priority leaderboard. Click on any request to view its mathematical score breakdown and audit trail.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex space-x-2">
          {(['All', 'Pending', 'Allocated'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab === 'All' ? 'All Requests' : tab === 'Pending' ? 'Pending Requests' : 'Allocated Aid'}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline-block">
          Showing {filteredRequests.length} ranked requests
        </span>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Computing transparent rankings...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Leaderboard Table / List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredRequests.map((req, index) => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className={`bg-slate-900/90 border rounded-2xl p-5 shadow-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-slate-900'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      {/* Rank Medal / Badge */}
                      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-sm font-black text-indigo-400 shrink-0">
                        #{index + 1}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-base font-bold text-white">
                            {req.quantity}x {req.category}
                          </h3>
                          <StatusBadge status={req.status} />
                        </div>
                        <p className="text-xs text-slate-400">
                          Requested by <span className="text-slate-200">{req.requesterName}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end space-x-4">
                      <div className="text-left sm:text-right">
                        <span className="block text-[10px] uppercase font-bold text-slate-500">
                          Score
                        </span>
                        <span className="text-xl font-black text-indigo-400">
                          {req.rankingScore} <span className="text-xs text-slate-500">/ 100</span>
                        </span>
                      </div>

                      <div className="sm:pl-2">
                        <UrgencyBadge urgency={req.urgency} />
                      </div>
                    </div>
                  </div>

                  {/* Compact score breakdown meters */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                      <span className="block text-[10px] text-slate-400">Votes ({req.voteCount})</span>
                      <span className="font-semibold text-emerald-400">+{req.scoreBreakdown.votePoints} pts</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                      <span className="block text-[10px] text-slate-400">Urgency</span>
                      <span className="font-semibold text-amber-400">+{req.scoreBreakdown.urgencyPoints} pts</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                      <span className="block text-[10px] text-slate-400">Time Priority</span>
                      <span className="font-semibold text-cyan-400">+{req.scoreBreakdown.timePoints} pts</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Side Detail Audit Card */}
          <div className="lg:col-span-1 space-y-6">
            {selectedRequest ? (
              <ScoreBreakdownCard
                requestTitle={`${selectedRequest.quantity}x ${selectedRequest.category}`}
                requesterName={selectedRequest.requesterName}
                voteCount={selectedRequest.voteCount}
                urgency={selectedRequest.urgency}
                submissionDate={selectedRequest.submissionDate}
                rankingScore={selectedRequest.rankingScore}
                breakdown={selectedRequest.scoreBreakdown}
              />
            ) : (
              <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl text-slate-400 text-xs">
                Select any request from the list to view its complete audit trail.
              </div>
            )}

            {/* Available Resource Inventory Match Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                <span>Inventory Match Status</span>
              </h4>

              <div className="space-y-3">
                {resources.map((res) => (
                  <div key={res.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                    <div className="flex justify-between font-bold text-white">
                      <span>{res.name}</span>
                      <span className="text-indigo-400">{res.availableQuantity} / {res.totalQuantity} {res.unit}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${(res.availableQuantity / res.totalQuantity) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

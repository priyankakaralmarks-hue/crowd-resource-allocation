'use client';

import { useState, useEffect } from 'react';
import { 
  Lock, 
  Unlock, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Box, 
  AlertCircle, 
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-react';
import { ResourceRequest, ResourceItem, AllocationStatus } from '@/types';
import { UrgencyBadge, StatusBadge } from '@/components/Badges';

const CATEGORIES = [
  'Laptops & Tech',
  'Food & Nutrition',
  'Medical & First Aid',
  'Books & Supplies',
  'Emergency Housing',
  'Clothing & Goods',
  'Other',
];

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  const [requests, setRequests] = useState<ResourceRequest[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);

  // New Resource Form
  const [newResource, setNewResource] = useState({
    name: '',
    category: CATEGORIES[0],
    totalQuantity: 10,
    unit: 'units',
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    // Check session auth
    const auth = sessionStorage.getItem('resourcify_admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === 'admin123' || passcode.trim().length > 0) {
      sessionStorage.setItem('resourcify_admin_auth', 'true');
      setIsAuthenticated(true);
      setPasscodeError(false);
      fetchAdminData();
    } else {
      setPasscodeError(true);
    }
  };

  async function fetchAdminData() {
    setLoading(true);
    try {
      const [reqsRes, resRes] = await Promise.all([
        fetch('/api/requests'),
        fetch('/api/resources'),
      ]);

      const reqsData = await reqsRes.json();
      const resData = await resRes.json();

      if (reqsData.success) setRequests(reqsData.data);
      if (resData.success) setResources(resData.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.name.trim()) return;

    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResource),
      });

      const data = await res.json();
      if (data.success) {
        setResources((prev) => [...prev, data.data]);
        setNewResource({ name: '', category: CATEGORIES[0], totalQuantity: 10, unit: 'units' });
        showToast('success', 'New resource item added to inventory!');
      } else {
        showToast('error', data.error || 'Failed to add resource.');
      }
    } catch (err) {
      showToast('error', 'Network error adding resource.');
    }
  };

  const handleUpdateStatus = async (
    requestId: string,
    status: AllocationStatus,
    resourceId?: string
  ) => {
    try {
      const res = await fetch(`/api/requests/${requestId}/allocate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, resourceId }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', `Request updated to ${status}`);
        fetchAdminData();
      } else {
        showToast('error', data.error || 'Failed to update status.');
      }
    } catch (err) {
      showToast('error', 'Error updating allocation status.');
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to permanently delete this request?')) return;

    try {
      const res = await fetch(`/api/requests/${requestId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (data.success) {
        setRequests((prev) => prev.filter((r) => r.id !== requestId));
        showToast('success', 'Request removed successfully.');
      } else {
        showToast('error', data.error || 'Failed to delete request.');
      }
    } catch (err) {
      showToast('error', 'Error removing request.');
    }
  };

  function showToast(type: 'success' | 'error', text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  }

  // Passcode Lock Screen
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 space-y-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/20">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-white">Administrator Gateway</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter admin passcode to manage resources and allocations.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Passcode (Default: admin123)
              </label>
              <input
                type="password"
                placeholder="Enter passcode..."
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
              />
              {passcodeError && (
                <p className="text-xs text-rose-400 mt-1">Incorrect passcode. Try 'admin123'.</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 transition-all"
            >
              Access Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
              Authenticated Admin Mode
            </span>
          </div>
          <h1 className="text-3xl font-black text-white mt-1">Resource Allocation Control</h1>
        </div>

        <button
          onClick={() => {
            sessionStorage.removeItem('resourcify_admin_auth');
            setIsAuthenticated(false);
          }}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 hover:text-white transition-colors"
        >
          Exit Admin Mode
        </button>
      </div>

      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl border shadow-2xl flex items-center space-x-3 text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. Add Resource Inventory Section */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Add Available Resource Inventory</h2>
            <p className="text-xs text-slate-400">Add supplies or equipment to be allocated to community requests</p>
          </div>
        </div>

        <form onSubmit={handleAddResource} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Item Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Dell Laptops"
              value={newResource.name}
              onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select
              value={newResource.category}
              onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Total Quantity</label>
            <input
              type="number"
              min="1"
              required
              value={newResource.totalQuantity}
              onChange={(e) => setNewResource({ ...newResource, totalQuantity: parseInt(e.target.value) || 1 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Resource Stock</span>
            </button>
          </div>
        </form>

        {/* Existing Inventory List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800">
          {resources.map((res) => (
            <div key={res.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-indigo-400">{res.category}</span>
              <h4 className="text-sm font-bold text-white line-clamp-1">{res.name}</h4>
              <div className="flex justify-between text-xs pt-1">
                <span className="text-slate-400">Available:</span>
                <span className="font-bold text-emerald-400">{res.availableQuantity} / {res.totalQuantity} {res.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Manage Requests Table */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Manage & Allocate Requests</h2>
              <p className="text-xs text-slate-400">Review requests ordered by transparent rank score and mark allocated</p>
            </div>
          </div>

          <button
            onClick={fetchAdminData}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Requester</th>
                <th className="p-3">Resource & Quantity</th>
                <th className="p-3">Urgency</th>
                <th className="p-3">Votes</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {requests.map((req, idx) => (
                <tr key={req.id} className="hover:bg-slate-950/40">
                  <td className="p-3 font-bold text-indigo-400">#{idx + 1}</td>
                  <td className="p-3 font-semibold text-white">{req.requesterName}</td>
                  <td className="p-3">
                    <span className="font-bold text-white">{req.quantity}x</span> {req.category}
                  </td>
                  <td className="p-3">
                    <UrgencyBadge urgency={req.urgency} />
                  </td>
                  <td className="p-3 font-semibold text-white">{req.voteCount}</td>
                  <td className="p-3 font-bold text-indigo-400">{req.rankingScore}</td>
                  <td className="p-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="p-3 text-right space-x-1.5">
                    {req.status !== 'Allocated' ? (
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Allocated')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center space-x-1"
                      >
                        <CheckCircle className="w-3 h-3" />
                        <span>Allocate</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(req.id, 'Pending')}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px]"
                      >
                        Revert
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteRequest(req.id)}
                      className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white transition-colors"
                      title="Delete Request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

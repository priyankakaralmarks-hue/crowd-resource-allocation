import Link from 'next/link';
import { ShieldAlert, CheckCircle2, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/90 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Resourcify</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              A transparent, crowd-sourced resource allocation application designed to fairly distribute limited aid, tech supplies, and emergency goods when demand exceeds supply.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Zero external database setup required • Embedded SQLite Storage</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home Overview</Link></li>
              <li><Link href="/submit" className="hover:text-white transition-colors">Submit Resource Request</Link></li>
              <li><Link href="/vote" className="hover:text-white transition-colors">Community Voting</Link></li>
              <li><Link href="/ranking" className="hover:text-white transition-colors">Ranking Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Administration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Allocation Formula</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">
              <strong className="text-slate-200">Total Score (100 pts)</strong> =
              <br />• 50% Community Upvotes
              <br />• 30% Need Urgency Level
              <br />• 20% Submission Time Priority
            </p>
            <span className="inline-block px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono">
              Score = V×0.5 + U×0.3 + T×0.2
            </span>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Resourcify Crowd-Sourced Resource Allocation Tool.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Built with fairness, transparency & community trust</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

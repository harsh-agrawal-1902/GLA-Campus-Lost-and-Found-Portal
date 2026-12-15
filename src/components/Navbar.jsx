import React from 'react';
import {
  Search,
  PlusCircle,
  FileText,
  ClipboardCheck,
  ShieldCheck,
  GraduationCap,
  AlertTriangle,
} from 'lucide-react';
import { PRIVACY_NOTICE_TEXT, isSupabaseConfigured } from '../lib/supabase';

const NAV_ITEMS = [
  { id: 'browse', label: 'Browse Items', icon: Search },
  { id: 'report', label: 'Report Item', icon: PlusCircle },
  { id: 'details', label: 'Item Details', icon: FileText },
  { id: 'claims', label: 'My Claims', icon: ClipboardCheck },
];

export default function Navbar({ activePage, onNavigate, hasSelectedItem }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gla-navy text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Campus Lost &amp; Found Portal
              </h1>
              <p className="text-xs font-medium text-slate-500">
                GLA University &bull; Campus Help-Desk Verified
              </p>
            </div>
          </button>

          {/* State-based Navigation */}
          <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gla-navy text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.id === 'details' && hasSelectedItem && !isActive && (
                    <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Visible Privacy Badge Bar */}
      <div className="border-t border-emerald-200 bg-emerald-50/90">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-xs font-medium text-emerald-900 sm:px-6 lg:px-8">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{PRIVACY_NOTICE_TEXT}</span>
        </div>
      </div>

      {/* Missing .env Warning */}
      {!isSupabaseConfigured && (
        <div className="border-t border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-xs text-amber-900 sm:px-6 lg:px-8">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Supabase is not configured yet. Add{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">VITE_SUPABASE_URL</code>{' '}
              and{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              to your <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env</code> file
              and restart the dev server.
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

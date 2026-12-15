import React from 'react';

export function TypeBadge({ type }) {
  const isLost = type === 'Lost';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        isLost
          ? 'bg-rose-50 text-rose-700 ring-rose-600/20'
          : 'bg-teal-50 text-teal-700 ring-teal-600/20'
      }`}
    >
      {type || 'Unknown'}
    </span>
  );
}

export function ItemStatusBadge({ status }) {
  const styles = {
    Open: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    Claimed: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    'Handed Over': 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20'
      }`}
    >
      {status || 'Open'}
    </span>
  );
}

export function ClaimStatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Approved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20'
      }`}
    >
      {status || 'Pending'}
    </span>
  );
}

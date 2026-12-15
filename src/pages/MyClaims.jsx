import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Search,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Eye,
  EyeOff,
  AlertCircle,
  Inbox,
  MapPin,
  Tag,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { STAFF_PASSCODE, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchClaimsWithItems,
  approveClaimAndHandover,
  rejectClaim,
} from '../lib/api';
import ItemPhoto from '../components/ItemPlaceholder';
import {
  TypeBadge,
  ItemStatusBadge,
  ClaimStatusBadge,
} from '../components/StatusBadge';

export default function MyClaims({ onViewItem, onToast }) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [claimantSearch, setClaimantSearch] = useState('');

  // Staff mode state
  const [staffUnlocked, setStaffUnlocked] = useState(false);
  const [showStaffPrompt, setShowStaffPrompt] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  // Track which claim is currently updating
  const [processingClaimId, setProcessingClaimId] = useState(null);

  const loadClaims = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to view claims.'
      );
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchClaimsWithItems();
      setClaims(data);
    } catch (err) {
      setError(err.message || 'Unable to load claims right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const filteredClaims = useMemo(() => {
    const query = claimantSearch.trim().toLowerCase();
    if (!query) return claims;
    return claims.filter((claim) =>
      (claim.claimant_id || '').toLowerCase().includes(query)
    );
  }, [claims, claimantSearch]);

  const canRevealProof = (claim) => {
    if (staffUnlocked) return true;
    const trimmedQuery = claimantSearch.trim().toLowerCase();
    if (!trimmedQuery) return false;
    return (claim.claimant_id || '').trim().toLowerCase() === trimmedQuery;
  };

  const handleUnlockStaff = (e) => {
    e.preventDefault();
    if (passcodeInput.trim() === STAFF_PASSCODE) {
      setStaffUnlocked(true);
      setShowStaffPrompt(false);
      setPasscodeInput('');
      setPasscodeError('');
      onToast({
        type: 'success',
        message: 'Campus Help-Desk Staff Mode unlocked.',
      });
    } else {
      setPasscodeError('Incorrect Staff Passcode. Please try again.');
    }
  };

  const handleLockStaff = () => {
    setStaffUnlocked(false);
    setPasscodeInput('');
    setPasscodeError('');
    onToast({
      type: 'info',
      message: 'Staff Mode locked. Private proofs are masked again.',
    });
  };

  const handleApproveAndHandover = async (claim) => {
    setProcessingClaimId(claim.id);
    try {
      await approveClaimAndHandover({
        claimId: claim.id,
        itemId: claim.item_id,
      });
      onToast({
        type: 'success',
        message: `Claim #${claim.id} approved and Item #${claim.item_id} marked as Handed Over.`,
      });
      await loadClaims();
    } catch (err) {
      onToast({
        type: 'error',
        message: err.message || 'Failed to approve claim.',
      });
    } finally {
      setProcessingClaimId(null);
    }
  };

  const handleReject = async (claim) => {
    setProcessingClaimId(claim.id);
    try {
      await rejectClaim({ claimId: claim.id });
      onToast({
        type: 'info',
        message: `Claim #${claim.id} has been rejected.`,
      });
      await loadClaims();
    } catch (err) {
      onToast({
        type: 'error',
        message: err.message || 'Failed to reject claim.',
      });
    } finally {
      setProcessingClaimId(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & Staff Mode Trigger */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            My Claims &amp; Verification Queue
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track claim statuses. Private proof stays masked unless you search your exact Claimant
            ID or unlock Staff Mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadClaims}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {staffUnlocked ? (
            <button
              type="button"
              onClick={handleLockStaff}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm hover:bg-emerald-100"
            >
              <Unlock className="h-4 w-4" />
              <span>Staff Mode Active (Lock)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowStaffPrompt((prev) => !prev);
                setPasscodeError('');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-gla-navy px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              <Lock className="h-4 w-4" />
              <span>Campus Help-Desk Staff Mode</span>
            </button>
          )}
        </div>
      </div>

      {/* Staff Passcode Box */}
      {showStaffPrompt && !staffUnlocked && (
        <form
          onSubmit={handleUnlockStaff}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" />
              <div>
                <p className="text-sm font-semibold text-indigo-950">
                  Unlock Campus Help-Desk Staff Mode
                </p>
                <p className="text-xs text-indigo-800">
                  Demo Passcode for testing:{' '}
                  <code className="rounded bg-indigo-100 px-1.5 py-0.5 font-mono font-bold text-indigo-950">
                    {STAFF_PASSCODE}
                  </code>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError('');
                }}
                placeholder="Enter Staff Passcode"
                aria-label="Staff Passcode"
                className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Unlock
              </button>
              <button
                type="button"
                onClick={() => setShowStaffPrompt(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
          {passcodeError && (
            <p className="mt-2 text-xs font-semibold text-rose-700">{passcodeError}</p>
          )}
        </form>
      )}

      {/* Staff Active Banner */}
      {staffUnlocked && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>
            <strong>Staff Mode Unlocked:</strong> Full private proofs are visible. You can approve
            &amp; hand over valid claims or reject invalid ones.
          </span>
        </div>
      )}

      {/* Claimant ID Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={claimantSearch}
              onChange={(e) => setClaimantSearch(e.target.value)}
              placeholder="Search by your exact Claimant ID (e.g., 2315000421) to filter & unmask your proof..."
              aria-label="Filter by Claimant ID"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          {claimantSearch && (
            <button
              type="button"
              onClick={() => setClaimantSearch('')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Search
            </button>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldAlert className="h-3.5 w-3.5 text-slate-400" />
          <span>
            For privacy, <code className="font-mono">private_proof</code> stays masked until you
            enter your exact Claimant ID above or unlock Help-Desk Staff Mode.
          </span>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Could not load claims</p>
              <p className="text-rose-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadClaims}
            className="self-start rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 sm:self-center"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredClaims.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {claimantSearch.trim()
              ? 'No claims found for that Claimant ID'
              : 'No claims submitted yet'}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {claimantSearch.trim()
              ? 'Double-check your Roll No / Student ID or clear the search box to see all claims.'
              : 'Claims submitted from Item Details pages will appear here for tracking and verification.'}
          </p>
        </div>
      )}

      {/* Claims List */}
      {!loading && !error && filteredClaims.length > 0 && (
        <div className="space-y-4">
          {filteredClaims.map((claim) => {
            const proofVisible = canRevealProof(claim);
            const item = claim.item;
            const isProcessing = processingClaimId === claim.id;
            const isPending = claim.status === 'Pending';

            return (
              <article
                key={claim.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 p-5 md:flex-row">
                  {/* Linked Item Thumbnail */}
                  <div className="w-full shrink-0 md:w-44">
                    <ItemPhoto
                      photoUrl={item?.photoUrl || null}
                      category={item?.category || 'Other'}
                      alt={item ? `${item.type} ${item.category}` : 'Linked item'}
                      className="h-36 w-full rounded-xl border border-slate-100 md:h-full"
                      showCaption={true}
                    />
                  </div>

                  {/* Claim & Linked Item Details */}
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-3">
                      {/* Top row: Claim ID, Claimant ID, Status */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Claim #{claim.id}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800">
                            Claimant: {claim.claimant_id}
                          </span>
                        </div>
                        <ClaimStatusBadge status={claim.status} />
                      </div>

                      {/* Linked Item Summary */}
                      {item ? (
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <TypeBadge type={item.type} />
                              <ItemStatusBadge status={item.status} />
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                                <Tag className="h-3.5 w-3.5" />
                                {item.category}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                                <MapPin className="h-3.5 w-3.5" />
                                {item.location}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onViewItem(item.id)}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                            >
                              View Item #{item.id} &rarr;
                            </button>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm text-slate-700">
                            {item.description}
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                          Linked item #{claim.item_id} details unavailable.
                        </div>
                      )}

                      {/* Private Proof Block */}
                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            {proofVisible ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                            )}
                            Private Proof
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {staffUnlocked
                              ? 'Visible (Staff Mode)'
                              : proofVisible
                              ? 'Visible (Exact Claimant ID match)'
                              : 'Masked for privacy'}
                          </span>
                        </div>

                        {proofVisible ? (
                          <p className="mt-1.5 whitespace-pre-line text-sm font-medium text-slate-900">
                            {claim.private_proof}
                          </p>
                        ) : (
                          <p className="mt-1.5 select-none font-mono text-sm tracking-wider text-slate-400">
                            •••••••••••••••••••••• (Hidden — enter exact Claimant ID or Staff Mode)
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Staff Actions */}
                    {staffUnlocked && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <span className="text-xs font-medium text-slate-500">
                          Help-Desk Verification Actions
                        </span>

                        {isPending ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleApproveAndHandover(claim)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isProcessing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              <span>Approve &amp; Handover</span>
                            </button>

                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleReject(claim)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isProcessing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" />
                              )}
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-slate-500">
                            Decision recorded: {claim.status}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

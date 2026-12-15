import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  MapPin,
  Tag,
  UserCheck,
  ShieldCheck,
  AlertCircle,
  Send,
  Loader2,
  ClipboardCheck,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { PRIVACY_NOTICE_TEXT, isSupabaseConfigured } from '../lib/supabase';
import { fetchItemById, submitClaim } from '../lib/api';
import ItemPhoto from '../components/ItemPlaceholder';
import { TypeBadge, ItemStatusBadge } from '../components/StatusBadge';

export default function ItemDetails({
  itemId,
  onBack,
  onNavigateClaims,
  onToast,
}) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Claim form state
  const [claimantId, setClaimantId] = useState('');
  const [privateProof, setPrivateProof] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimSubmitted, setClaimSubmitted] = useState(false);

  const loadItem = useCallback(async () => {
    if (!itemId) {
      setItem(null);
      return;
    }
    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.'
      );
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchItemById(itemId);
      if (!data) {
        setError(`Item #${itemId} was not found.`);
      }
      setItem(data);
    } catch (err) {
      setError(err.message || 'Unable to load item details.');
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    setClaimSubmitted(false);
    setFormErrors({});
    loadItem();
  }, [loadItem]);

  if (!itemId) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Search className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          No Item Selected
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select an item from Browse Items to view its full details and submit a verification
          claim.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gla-navy px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Go to Browse Items</span>
        </button>
      </section>
    );
  }

  const validateClaim = () => {
    const nextErrors = {};
    if (!claimantId.trim()) {
      nextErrors.claimant_id = 'Claimant ID (Roll No / Student ID) is required.';
    } else if (/[@]/.test(claimantId) || /\b\d{10}\b/.test(claimantId.replace(/\s+/g, ''))) {
      nextErrors.claimant_id =
        'Use your University Roll No / Student ID only — do not enter email or phone number.';
    }

    if (!privateProof.trim()) {
      nextErrors.private_proof =
        'Private proof is required (e.g., unique mark, color, lockscreen, or contents inside).';
    } else if (privateProof.trim().length < 8) {
      nextErrors.private_proof =
        'Please provide a more specific proof (at least 8 characters) for Help-Desk verification.';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!item || !validateClaim()) return;

    setSubmittingClaim(true);
    try {
      await submitClaim({
        item_id: item.id,
        claimant_id: claimantId,
        private_proof: privateProof,
      });

      setClaimSubmitted(true);
      setClaimantId('');
      setPrivateProof('');
      setFormErrors({});
      onToast({
        type: 'success',
        message: 'Claim submitted with status Pending! Help-Desk staff will review your proof.',
      });
    } catch (err) {
      onToast({
        type: 'error',
        message: err.message || 'Failed to submit claim.',
      });
    } finally {
      setSubmittingClaim(false);
    }
  };

  const isHandedOver = item?.status === 'Handed Over';

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Browse Items</span>
        </button>

        <button
          type="button"
          onClick={onNavigateClaims}
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>View My Claims</span>
        </button>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-slate-500" />
          <p className="mt-2 text-sm text-slate-500">Loading item details...</p>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Unable to display item</p>
            <p className="text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && item && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Item Details Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
            <div className="relative">
              <ItemPhoto
                photoUrl={item.photoUrl}
                category={item.category}
                alt={`${item.type} ${item.category}`}
                className="h-72 w-full sm:h-80"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                <TypeBadge type={item.type} />
                <ItemStatusBadge status={item.status} />
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Item #{item.id}
                </span>
                <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-700">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1">
                    <Tag className="h-3.5 w-3.5 text-slate-500" />
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {item.location}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-500">Description</h3>
                <p className="mt-1.5 whitespace-pre-line text-base leading-relaxed text-slate-900">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <UserCheck className="h-4 w-4 shrink-0 text-slate-500" />
                <span>
                  Reported by University ID:{' '}
                  <strong className="font-mono text-slate-900">{item.reporter_id}</strong>
                </span>
              </div>

              {/* Privacy Notice */}
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>{PRIVACY_NOTICE_TEXT}</span>
              </div>
            </div>
          </div>

          {/* Right: Claim This Item Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">Claim This Item</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Provide private verification details that only the rightful owner would know. Your
                proof is kept hidden from the public and reviewed by Campus Help-Desk staff.
              </p>

              {isHandedOver ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <p className="font-semibold">Item Already Handed Over</p>
                  <p className="mt-1 text-xs text-emerald-800">
                    This item has already been verified and handed over via Campus Help-Desk. New
                    claims are closed.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} noValidate className="mt-5 space-y-4">
                  {claimSubmitted && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-semibold">Claim submitted (Pending)</p>
                        <p className="mt-0.5">
                          Check status anytime on the{' '}
                          <button
                            type="button"
                            onClick={onNavigateClaims}
                            className="font-semibold underline hover:text-emerald-700"
                          >
                            My Claims
                          </button>{' '}
                          page.
                        </p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="claimant_id"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Claimant ID (Roll No / Student ID) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="claimant_id"
                      type="text"
                      value={claimantId}
                      onChange={(e) => {
                        setClaimantId(e.target.value);
                        setFormErrors((prev) => ({ ...prev, claimant_id: undefined }));
                      }}
                      placeholder="e.g., 2315000421"
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                        formErrors.claimant_id
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                      }`}
                    />
                    {formErrors.claimant_id && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {formErrors.claimant_id}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="private_proof"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Private Proof of Ownership <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="private_proof"
                      rows={4}
                      value={privateProof}
                      onChange={(e) => {
                        setPrivateProof(e.target.value);
                        setFormErrors((prev) => ({ ...prev, private_proof: undefined }));
                      }}
                      placeholder="e.g., Scratch on bottom-left corner, blue sticker inside cover, contents inside pouch, last 4 digits of serial..."
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                        formErrors.private_proof
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                      }`}
                    />
                    {formErrors.private_proof ? (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {formErrors.private_proof}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-slate-500">
                        Masked publicly — visible only to you (via exact Claimant ID) and Help-Desk
                        staff.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submittingClaim}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gla-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingClaim ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting Claim...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Claim</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

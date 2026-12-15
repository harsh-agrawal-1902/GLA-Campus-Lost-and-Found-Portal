import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Upload,
  X,
  Send,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import {
  ITEM_TYPES,
  ITEM_CATEGORIES,
  ITEM_LOCATIONS,
  PRIVACY_NOTICE_TEXT,
  isSupabaseConfigured,
} from '../lib/supabase';
import { createItemWithOptionalPhoto } from '../lib/api';
import { autoCategorizeDescription } from '../utils/categorizer';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ReportItem({ onToast, onItemCreated, onCancel }) {
  const [reporterId, setReporterId] = useState('');
  const [type, setType] = useState('Lost');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [errors, setErrors] = useState({});
  const [categorizerFeedback, setCategorizerFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdResult, setCreatedResult] = useState(null);

  const fileInputRef = useRef(null);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleAutoCategorize = () => {
    const result = autoCategorizeDescription(description);
    setCategorizerFeedback(result);
    if (result.category) {
      setCategory(result.category);
      clearFieldError('category');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Please upload a valid image file (PNG, JPG, WEBP, etc.).',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Image must be 5 MB or smaller.',
      }));
      return;
    }

    clearFieldError('photo');
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(null);
    setPhotoPreview('');
    clearFieldError('photo');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!reporterId.trim()) {
      nextErrors.reporter_id = 'Reporter ID (Roll No / Student ID) is required.';
    } else if (/[@]/.test(reporterId) || /\b\d{10}\b/.test(reporterId.replace(/\s+/g, ''))) {
      nextErrors.reporter_id =
        'Do not enter email addresses or 10-digit phone numbers. Use your University Roll No / Student ID only.';
    }

    if (!ITEM_TYPES.includes(type)) {
      nextErrors.type = 'Please select Lost or Found.';
    }
    if (!ITEM_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please select an item category.';
    }
    if (!ITEM_LOCATIONS.includes(location)) {
      nextErrors.location = 'Please select a campus location.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please provide a clear description of the item.';
    } else if (description.trim().length < 10) {
      nextErrors.description = 'Description should be at least 10 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    if (!isSupabaseConfigured) {
      setSubmitError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { item, photoError } = await createItemWithOptionalPhoto({
        reporter_id: reporterId,
        type,
        category,
        location,
        description,
        photoFile,
      });

      if (photoError) {
        onToast({
          type: 'info',
          message: `Item #${item.id} reported, but photo upload had an issue: ${photoError}`,
        });
      } else {
        onToast({
          type: 'success',
          message: `${item.type} item #${item.id} reported successfully!`,
        });
      }

      setCreatedResult({ item, photoError });
      setReporterId('');
      setType('Lost');
      setCategory('');
      setLocation('');
      setDescription('');
      setCategorizerFeedback(null);
      handleRemovePhoto();
    } catch (err) {
      setSubmitError(err.message || 'Could not submit item report.');
      onToast({
        type: 'error',
        message: err.message || 'Failed to submit item report.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Report a Lost or Found Item
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Submit item details to help reunite belongings with GLA University students and staff.
        </p>
      </div>

      {/* Privacy Notice Card */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <div>
          <p className="font-semibold">{PRIVACY_NOTICE_TEXT}</p>
          <p className="mt-0.5 text-xs text-emerald-800">
            Only enter your University Roll No / Student ID. Never include your phone number or
            personal email in any field.
          </p>
        </div>
      </div>

      {/* Success Banner after reporting */}
      {createdResult && (
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Report submitted (Item #{createdResult.item.id})
              </p>
              <p className="text-xs text-slate-600">
                {createdResult.photoError
                  ? `Saved without photo (${createdResult.photoError}).`
                  : 'Your report is now visible on the Browse Items board.'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onItemCreated(createdResult.item.id)}
              className="rounded-lg bg-gla-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              View Item
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse All
            </button>
          </div>
        </div>
      )}

      {/* Report Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Reporter ID & Type */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reporter_id"
              className="block text-sm font-semibold text-slate-800"
            >
              Reporter ID (Roll No / Student ID) <span className="text-rose-600">*</span>
            </label>
            <input
              id="reporter_id"
              type="text"
              value={reporterId}
              onChange={(e) => {
                setReporterId(e.target.value);
                clearFieldError('reporter_id');
              }}
              placeholder="e.g., 2315000421 or GLA-ST-108"
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
                errors.reporter_id
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {errors.reporter_id ? (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.reporter_id}</p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                University ID only — no phone numbers or emails.
              </p>
            )}
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Report Type <span className="text-rose-600">*</span>
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              {ITEM_TYPES.map((option) => {
                const selected = type === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setType(option);
                      clearFieldError('type');
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                      selected
                        ? option === 'Lost'
                          ? 'border-rose-600 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20'
                          : 'border-teal-600 bg-teal-50 text-teal-700 ring-2 ring-teal-500/20'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {errors.type && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.type}</p>
            )}
          </div>
        </div>

        {/* Description + AI-Assisted Mock Categorizer */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-800"
            >
              Item Description <span className="text-rose-600">*</span>
            </label>

            <button
              type="button"
              onClick={handleAutoCategorize}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Assisted (Labelled Mock) Auto-Categorizer</span>
            </button>
          </div>

          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearFieldError('description');
            }}
            placeholder="Describe the item clearly (brand, color, approximate time, distinguishing appearance — avoid posting secret proof details if Found)."
            className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
            }`}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
          )}

          {categorizerFeedback && (
            <div
              className={`mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                categorizerFeedback.category
                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-800'
                  : 'border border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{categorizerFeedback.message}</span>
            </div>
          )}
        </div>

        {/* Category & Location */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-semibold text-slate-800"
            >
              Category <span className="text-rose-600">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                clearFieldError('category');
              }}
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.category
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            >
              <option value="">Select category...</option>
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.category}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-sm font-semibold text-slate-800"
            >
              Campus Location <span className="text-rose-600">*</span>
            </label>
            <select
              id="location"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                clearFieldError('location');
              }}
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.location
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            >
              <option value="">Select location...</option>
              {ITEM_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.location}</p>
            )}
          </div>
        </div>

        {/* Optional Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            Item Photo <span className="text-xs font-normal text-slate-500">(Optional, max 5 MB)</span>
          </label>

          {!photoPreview ? (
            <label
              htmlFor="photo-upload"
              className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50/40"
            >
              <Upload className="h-7 w-7 text-slate-400" />
              <span className="mt-2 text-sm font-medium text-slate-700">
                Click to upload an item photo
              </span>
              <span className="mt-0.5 text-xs text-slate-500">
                PNG, JPG, or WEBP up to 5 MB
              </span>
              <input
                ref={fileInputRef}
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="mt-2 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <img
                src={photoPreview}
                alt="Selected item preview"
                className="h-20 w-24 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">
                  {photoFile?.name}
                </p>
                <p className="text-xs text-slate-500">
                  {photoFile ? `${(photoFile.size / 1024).toFixed(1)} KB` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          )}

          {errors.photo && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.photo}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-gla-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit Report</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

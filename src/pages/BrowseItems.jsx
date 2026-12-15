import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Search,
  MapPin,
  Tag,
  RefreshCw,
  AlertCircle,
  Inbox,
  PlusCircle,
  Eye,
  RotateCcw,
} from 'lucide-react';
import {
  ITEM_TYPES,
  ITEM_CATEGORIES,
  ITEM_LOCATIONS,
  isSupabaseConfigured,
} from '../lib/supabase';
import { fetchItemsWithPhotos } from '../lib/api';
import ItemPhoto from '../components/ItemPlaceholder';
import { TypeBadge, ItemStatusBadge } from '../components/StatusBadge';

export default function BrowseItems({ onViewDetails, onNavigateReport }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');

  const loadItems = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError(
        'Supabase credentials are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to load campus items.'
      );
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchItemsWithPhotos();
      setItems(data);
    } catch (err) {
      setError(err.message || 'Unable to load items right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (locationFilter !== 'All' && item.location !== locationFilter) return false;

      if (query) {
        const desc = (item.description || '').toLowerCase();
        const cat = (item.category || '').toLowerCase();
        const loc = (item.location || '').toLowerCase();
        return desc.includes(query) || cat.includes(query) || loc.includes(query);
      }

      return true;
    });
  }, [items, searchQuery, typeFilter, categoryFilter, locationFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'All' ||
    categoryFilter !== 'All' ||
    locationFilter !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setCategoryFilter('All');
    setLocationFilter('All');
  };

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Browse Campus Items
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Search reported lost and found items across GLA University.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadItems}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onNavigateReport}
            className="inline-flex items-center gap-2 rounded-lg bg-gla-navy px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Report Item</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description, category, or location..."
              aria-label="Search items"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Type Dropdown */}
          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by Type"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Types</option>
              {ITEM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by Category"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Categories</option>
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Location Dropdown */}
          <div className="md:col-span-2">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by Location"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Locations</option>
              {ITEM_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter summary */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{filteredItems.length}</strong> of{' '}
            <strong className="text-slate-800">{items.length}</strong> reported items
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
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
              <p className="font-semibold">Could not load items</p>
              <p className="text-rose-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadItems}
            className="self-start rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 sm:self-center"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="h-44 animate-pulse bg-slate-200" />
              <div className="space-y-3 p-4">
                <div className="flex justify-between">
                  <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
                  <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
                </div>
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                <div className="h-9 w-full animate-pulse rounded-lg bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters ? 'No items match your filters' : 'No items reported yet'}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try clearing your search or selecting broader Type, Category, or Location filters.'
              : 'Be the first to report a lost or found item on the GLA University campus.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateReport}
              className="inline-flex items-center gap-2 rounded-lg bg-gla-navy px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Report Lost / Found Item</span>
            </button>
          </div>
        </div>
      )}

      {/* Items Card Grid */}
      {!loading && !error && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative">
                <ItemPhoto
                  photoUrl={item.photoUrl}
                  category={item.category}
                  alt={`${item.type} ${item.category} at ${item.location}`}
                  className="h-48 w-full"
                />
                <div className="absolute left-3 top-3">
                  <TypeBadge type={item.type} />
                </div>
                <div className="absolute right-3 top-3">
                  <ItemStatusBadge status={item.status} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                    <Tag className="h-3.5 w-3.5 text-slate-500" />
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {item.location}
                  </span>
                </div>

                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-700">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-400">
                    Item #{item.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewDetails(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

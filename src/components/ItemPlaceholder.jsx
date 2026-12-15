import React, { useState, useEffect } from 'react';
import {
  PenTool,
  Smartphone,
  CreditCard,
  BookOpen,
  Package,
  ImageOff,
} from 'lucide-react';

const CATEGORY_META = {
  Stationery: {
    icon: PenTool,
    bg: 'bg-indigo-50',
    text: 'text-indigo-500',
  },
  Electronics: {
    icon: Smartphone,
    bg: 'bg-sky-50',
    text: 'text-sky-500',
  },
  'ID Card': {
    icon: CreditCard,
    bg: 'bg-amber-50',
    text: 'text-amber-600',
  },
  Books: {
    icon: BookOpen,
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
  },
  Other: {
    icon: Package,
    bg: 'bg-slate-100',
    text: 'text-slate-500',
  },
};

export default function ItemPhoto({
  photoUrl,
  category,
  alt = 'Item photo',
  className = 'h-48 w-full',
  showCaption = true,
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoUrl]);

  const meta = CATEGORY_META[category] || CATEGORY_META.Other;
  const Icon = meta.icon;

  if (photoUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={photoUrl}
          alt={alt}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 ${meta.bg} ${meta.text} ${className}`}
    >
      {imgError ? (
        <ImageOff className="h-9 w-9 opacity-75" />
      ) : (
        <Icon className="h-10 w-10 opacity-85" />
      )}
      {showCaption && (
        <span className="text-xs font-medium text-slate-500">
          {imgError ? 'Photo unavailable' : `${category || 'Item'} — No photo`}
        </span>
      )}
    </div>
  );
}

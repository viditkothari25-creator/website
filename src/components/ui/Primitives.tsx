import React, { useState } from 'react';
import { Info, Search, Wheat, X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-[#D8C6A5]">
      <div className="space-y-1.5 min-w-0">
        <h1 className="font-display text-2xl sm:text-[30px] font-semibold tracking-tight text-[#3E332A] leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#73604E] max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  headerRight,
  children,
  className = '',
  noPadding = false,
}: {
  title?: string;
  description?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}) {
  return (
    <section
      className={`bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl ${className}`}
    >
      {(title || headerRight) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-[#E8D9BF]">
          <div className="min-w-0">
            {title && (
              <h3 className="text-[15px] font-semibold text-[#3E332A] tracking-tight">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-[#73604E] mt-0.5">{description}</p>
            )}
          </div>
          {headerRight && (
            <div className="flex items-center gap-2 shrink-0">{headerRight}</div>
          )}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function KpiCard({
  label,
  value,
  context,
  onClick,
}: {
  label: string;
  value: string | number;
  context: string;
  onClick?: () => void;
}) {
  const interactiveClasses = onClick
    ? 'cursor-pointer hover:border-[#2B4A34]/40 hover:bg-[#FFFFFF] transition-colors text-left w-full focus-visible:outline-2 focus-visible:outline-[#2B4A34] focus-visible:outline-offset-2'
    : '';
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      onClick={onClick}
      className={`bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl p-4 sm:p-5 ${interactiveClasses}`}
    >
      <p className="text-xs font-medium text-[#73604E]">{label}</p>
      <p className="font-mono tabular-nums text-2xl sm:text-[26px] font-semibold text-[#2B4A34] mt-2 leading-none">
        {value}
      </p>
      <p className="text-xs text-[#8D7966] mt-2.5 truncate">{context}</p>
    </Comp>
  );
}

export function DemonstrationNotice({
  message,
  compact = false,
}: {
  message?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg bg-[#F2E8D5] border border-[#D8C6A5] text-[#57483B] ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-[13px]'
      }`}
    >
      <Info className="w-4 h-4 text-[#9A7742] shrink-0 mt-0.5" aria-hidden="true" />
      <p className="leading-relaxed">
        {message ??
          'Demonstration environment: all sample recipes, nutritional profiles, sentiment scores, and laboratory readings are illustrative mock data and are not scientifically validated. Recipe generation uses deterministic rule-based logic rather than trained GAN, VAE, or predictive ML models.'}
      </p>
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  accentColor = '#2B4A34',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentColor?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E8D9BF] text-[#57483B] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center mb-2 opacity-90"
          style={{ backgroundColor: `${accentColor}1A`, color: accentColor }}
        >
          <Wheat className="w-5 h-5" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <span className="text-xs font-medium text-[#57483B] text-center">
            {fallbackTitle}
          </span>
        )}
        <span className="text-[11px] text-[#73604E] mt-0.5">Illustrative grain profile</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-lg bg-[#E8D9BF] ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2B4A34] ${
              active
                ? 'bg-[#FFFDF8] text-[#2B4A34] shadow-xs'
                : 'text-[#73604E] hover:text-[#3E332A]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className="w-4 h-4 text-[#8D7966] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-sm bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A] placeholder:text-[#8D7966] focus:outline-none focus:border-[#2B4A34] focus:ring-2 focus:ring-[#2B4A34]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8D7966] hover:text-[#3E332A] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-6 text-center">
      <div className="w-11 h-11 rounded-full bg-[#E8D9BF] text-[#2B4A34] flex items-center justify-center mx-auto mb-3">
        <Wheat className="w-5 h-5" aria-hidden="true" />
      </div>
      <h4 className="text-sm font-semibold text-[#3E332A]">{title}</h4>
      <p className="text-xs text-[#73604E] mt-1 max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 text-xs font-medium bg-[#2B4A34] text-[#FBF6EC] rounded-lg hover:bg-[#3A5D42] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213A28]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E8D9BF]">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#3E332A]">{title}</h3>
            {subtitle && <p className="text-xs text-[#73604E] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#73604E] hover:bg-[#E8D9BF] hover:text-[#3E332A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-[#57483B]">
        {children}
      </label>
      {hint && <span className="text-[11px] font-mono tabular-nums text-[#73604E]">{hint}</span>}
    </div>
  );
}

export const inputClassName =
  'w-full px-3 py-2 text-sm bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A] placeholder:text-[#8D7966] focus:outline-none focus:border-[#2B4A34] focus:ring-2 focus:ring-[#2B4A34]/15';

export const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-[13px] font-medium rounded-lg bg-[#2B4A34] text-[#FBF6EC] hover:bg-[#3A5D42] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2B4A34] focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

export const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-[13px] font-medium rounded-lg bg-[#FFFDF8] text-[#3E332A] border border-[#C4AF89] hover:bg-[#F2E8D5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2B4A34] focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

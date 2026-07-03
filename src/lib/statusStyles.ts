import { GrantStatus } from '../types';

export const STATUS_STYLES: Record<GrantStatus, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Submitted: 'bg-blue-100 text-blue-700',
  'Under Review': 'bg-amber-100 text-amber-800',
  Approved: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-red-100 text-red-700',
  'Needs Revision': 'bg-orange-100 text-orange-700',
};

export const STATUS_DOT: Record<GrantStatus, string> = {
  Draft: 'bg-slate-400',
  Submitted: 'bg-blue-500',
  'Under Review': 'bg-amber-500',
  Approved: 'bg-emerald-500',
  Rejected: 'bg-red-500',
  'Needs Revision': 'bg-orange-500',
};

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

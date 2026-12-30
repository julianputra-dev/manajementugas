import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { TaskPriority, TaskStatus } from '../types';

export const STATUS_OPTIONS: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: 'TODO', label: 'Belum Dikerjakan' },
  { value: 'IN_PROGRESS', label: 'Sedang Dikerjakan' },
  { value: 'DONE', label: 'Selesai' },
];

export const PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'LOW', label: 'Rendah' },
  { value: 'MEDIUM', label: 'Sedang' },
  { value: 'HIGH', label: 'Tinggi' },
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'Belum Dikerjakan',
  IN_PROGRESS: 'Sedang Dikerjakan',
  DONE: 'Selesai',
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: 'Rendah',
  MEDIUM: 'Sedang',
  HIGH: 'Tinggi',
};

export const STATUS_DOT_COLOR: Record<TaskStatus, string> = {
  TODO: '#71717A',
  IN_PROGRESS: '#D97706',
  DONE: '#059669',
};

export const PRIORITY_STYLE: Record<
  TaskPriority,
  { label: string; dotColor: string; badgeClass: string }
> = {
  HIGH: {
    label: 'Tinggi',
    dotColor: '#DC2626',
    badgeClass: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  },
  MEDIUM: {
    label: 'Sedang',
    dotColor: '#D97706',
    badgeClass: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  },
  LOW: {
    label: 'Rendah',
    dotColor: '#52525B',
    badgeClass: 'bg-[#F4F4F5] text-[#3F3F46] border-[#E4E4E7]',
  },
};

export const formatShortDate = (isoDate: string): string =>
  new Date(isoDate).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatDateTime = (isoDate: string): string =>
  new Date(isoDate).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const applyFieldErrors = <T extends FieldValues>(
  fieldErrors: Record<string, string> | undefined,
  setError: UseFormSetError<T>,
  allowedFields: readonly Path<T>[]
): void => {
  if (!fieldErrors) return;

  for (const [field, message] of Object.entries(fieldErrors)) {
    if (allowedFields.includes(field as Path<T>)) {
      setError(field as Path<T>, { type: 'server', message });
    }
  }
};

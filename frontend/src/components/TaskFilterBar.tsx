import { RotateCcw, Search } from 'lucide-react';
import type { Category, SortOrder, TaskPriority, TaskSortBy, TaskStatus } from '../types';
import { STATUS_OPTIONS } from '../utils/taskUi';

export interface TaskFilterState {
  search: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
  categoryId: string;
  sortBy: TaskSortBy;
  sortOrder: SortOrder;
}

interface TaskFilterBarProps {
  filters: TaskFilterState;
  categories: Category[];
  onFilterChange: <K extends keyof TaskFilterState>(key: K, value: TaskFilterState[K]) => void;
  onSortChange: (sortBy: TaskSortBy, sortOrder: SortOrder) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Urutkan: Terbaru' },
  { value: 'createdAt:asc', label: 'Urutkan: Terlama' },
  { value: 'dueDate:asc', label: 'Urutkan: Tenggat Terdekat' },
  { value: 'priority:desc', label: 'Urutkan: Prioritas Tertinggi' },
] as const;

const FILTER_PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'HIGH', label: 'Prioritas Tinggi' },
  { value: 'MEDIUM', label: 'Prioritas Sedang' },
  { value: 'LOW', label: 'Prioritas Rendah' },
];

const selectClassName =
  'w-full h-10 px-3 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-700 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 transition-colors';

export const TaskFilterBar = ({
  filters,
  categories,
  onFilterChange,
  onSortChange,
  onReset,
  hasActiveFilters,
}: TaskFilterBarProps) => {
  const rawSort = `${filters.sortBy}:${filters.sortOrder}`;
  const currentSortValue = SORT_OPTIONS.some((opt) => opt.value === rawSort)
    ? rawSort
    : 'createdAt:desc';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full md:flex-[2_1_240px] min-w-[220px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Cari judul tugas..."
            aria-label="Cari judul tugas"
            className="w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 transition-colors"
          />
        </div>

        <div className="flex-1 min-w-[155px]">
          <select
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value as TaskStatus | '')}
            aria-label="Filter berdasarkan status"
            className={selectClassName}
          >
            <option value="">Semua Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[155px]">
          <select
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value as TaskPriority | '')}
            aria-label="Filter berdasarkan prioritas"
            className={selectClassName}
          >
            <option value="">Semua Prioritas</option>
            {FILTER_PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[155px]">
          <select
            value={filters.categoryId}
            onChange={(e) => onFilterChange('categoryId', e.target.value)}
            aria-label="Filter berdasarkan kategori"
            className={selectClassName}
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[205px]">
          <select
            value={currentSortValue}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':') as [TaskSortBy, SortOrder];
              onSortChange(sortBy, sortOrder);
            }}
            aria-label="Urutkan tugas"
            className={selectClassName}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset semua filter
          </button>
        </div>
      )}
    </div>
  );
};

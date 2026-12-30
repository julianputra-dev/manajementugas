import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import type { Task, TaskStatus } from '../types';
import {
  formatShortDate,
  PRIORITY_STYLE,
  STATUS_DOT_COLOR,
  STATUS_OPTIONS,
} from '../utils/taskUi';

interface TaskCardProps {
  task: Task;
  isUpdatingStatus: boolean;
  onQuickStatusChange: (taskId: string, status: TaskStatus) => void;
  onViewDetail: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskCard = ({
  task,
  isUpdatingStatus,
  onQuickStatusChange,
  onViewDetail,
  onEdit,
  onDelete,
}: TaskCardProps) => {
  const priorityStyle = PRIORITY_STYLE[task.priority];
  const isOverdue =
    task.dueDate !== null &&
    task.status !== 'DONE' &&
    new Date(task.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  return (
    <article className="h-full bg-white rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-400 flex flex-col justify-between">
      <div>
        <button
          type="button"
          onClick={() => onViewDetail(task.id)}
          className="text-left text-[16px] leading-snug font-semibold text-zinc-900 hover:underline underline-offset-2 line-clamp-2"
        >
          {task.title}
        </button>

        {task.description ? (
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 line-clamp-2">
            {task.description}
          </p>
        ) : (
          <p className="mt-1.5 text-sm text-zinc-400">Tidak ada deskripsi tambahan</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium border ${priorityStyle.badgeClass}`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: priorityStyle.dotColor }}
            />
            {priorityStyle.label}
          </span>

          {task.category && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: task.category.color || '#71717A' }}
              />
              {task.category.name}
            </span>
          )}

          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isOverdue ? 'text-red-700' : 'text-zinc-600'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>
                Tenggat: {formatShortDate(task.dueDate)}
                {isOverdue ? ' (Terlambat)' : ''}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="pt-3.5 mt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex items-center">
          <span
            className="w-2 h-2 rounded-full absolute left-2.5 pointer-events-none"
            style={{ backgroundColor: STATUS_DOT_COLOR[task.status] }}
          />
          <select
            value={task.status}
            disabled={isUpdatingStatus}
            onChange={(e) => onQuickStatusChange(task.id, e.target.value as TaskStatus)}
            aria-label={`Ubah status tugas ${task.title}`}
            className="h-8 pl-6 pr-2.5 text-xs font-medium rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-60 transition-colors"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onViewDetail(task.id)}
            title="Lihat detail & riwayat aktivitas"
            className="h-8 inline-flex items-center gap-1 rounded-lg px-2 text-xs font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Detail</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit tugas"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            title="Hapus tugas"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, History, Loader2, Tag, X } from 'lucide-react';
import { fetchTaskDetail } from '../api/client';
import { formatDateTime, formatShortDate, PRIORITY_LABEL, STATUS_LABEL } from '../utils/taskUi';

interface TaskDetailModalProps {
  taskId: string | null;
  onClose: () => void;
}

export const TaskDetailModal = ({ taskId, onClose }: TaskDetailModalProps) => {
  const {
    data: task,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['task-detail', taskId],
    queryFn: () => fetchTaskDetail(taskId!),
    enabled: Boolean(taskId),
  });

  if (!taskId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <h2 id="task-detail-modal-title" className="text-base font-semibold text-zinc-900">
            Detail Tugas &amp; Activity Log
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-zinc-500 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-900" />
              <p className="text-sm">Memuat detail tugas...</p>
            </div>
          ) : isError || !task ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Gagal memuat detail tugas. Silakan tutup dan coba lagi.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <h3 className="text-lg font-semibold tracking-tight text-zinc-900">{task.title}</h3>
                <p className="text-sm text-zinc-600 whitespace-pre-line leading-relaxed">
                  {task.description || 'Tidak ada deskripsi untuk tugas ini.'}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                    <p className="text-xs text-zinc-500">Status</p>
                    <p className="text-xs font-semibold text-zinc-900 mt-0.5">
                      {STATUS_LABEL[task.status]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                    <p className="text-xs text-zinc-500">Prioritas</p>
                    <p className="text-xs font-semibold text-zinc-900 mt-0.5">
                      {PRIORITY_LABEL[task.priority]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                    <p className="text-xs text-zinc-500 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Kategori
                    </p>
                    <p className="text-xs font-semibold text-zinc-900 mt-0.5 truncate">
                      {task.category ? task.category.name : 'Tanpa Kategori'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                    <p className="text-xs text-zinc-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Tenggat
                    </p>
                    <p className="text-xs font-semibold text-zinc-900 mt-0.5">
                      {task.dueDate ? formatShortDate(task.dueDate) : '-'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200">
                <div className="flex items-center gap-2 mb-4">
                  <History className="w-4 h-4 text-zinc-700" />
                  <h4 className="text-sm font-semibold text-zinc-900">
                    Riwayat Aktivitas ({task.logs.length})
                  </h4>
                </div>

                {task.logs.length === 0 ? (
                  <p className="text-sm text-zinc-500">Belum ada catatan aktivitas.</p>
                ) : (
                  <ol className="relative border-l border-zinc-200 ml-2 space-y-4">
                    {task.logs.map((log) => (
                      <li key={log.id} className="ml-5">
                        <span
                          className={`absolute -left-[6px] mt-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-white ${
                            log.action === 'CREATED' ? 'bg-zinc-900' : 'bg-amber-600'
                          }`}
                        />
                        <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-3.5 py-2.5">
                          {log.action === 'CREATED' ? (
                            <p className="text-sm text-zinc-700">
                              Tugas dibuat dengan status awal{' '}
                              <span className="font-semibold text-zinc-900">
                                {STATUS_LABEL[log.newStatus]}
                              </span>
                            </p>
                          ) : (
                            <p className="text-sm text-zinc-700">
                              Status diubah dari{' '}
                              <span className="font-semibold text-zinc-900">
                                {log.previousStatus ? STATUS_LABEL[log.previousStatus] : '-'}
                              </span>{' '}
                              menjadi{' '}
                              <span className="font-semibold text-zinc-900">
                                {STATUS_LABEL[log.newStatus]}
                              </span>
                            </p>
                          )}
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-500">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(log.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-zinc-200 flex justify-end bg-zinc-50">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

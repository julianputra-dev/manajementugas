import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, FolderKanban, Loader2, LogOut, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';

interface NavbarProps {
  onOpenCategories: () => void;
}

export const Navbar = ({ onOpenCategories }: NavbarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success('Anda telah keluar dari akun.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Gagal keluar dari sesi. Silakan coba lagi.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-zinc-900 text-white flex items-center justify-center shrink-0">
            <CheckSquare className="w-4 h-4 stroke-[1.75]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight text-zinc-900 truncate">
              Task &amp; Activity Tracker
            </h1>
            <p className="hidden sm:block text-xs text-zinc-500">
              Manajemen Tugas &amp; Riwayat Progres
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {user && (
            <>
              <div className="hidden md:flex items-center gap-2 text-sm text-zinc-600">
                <UserIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                <span className="font-medium max-w-[160px] truncate">{user.name}</span>
              </div>
              <span className="hidden md:block h-5 w-px bg-zinc-200" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={onOpenCategories}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-white border border-zinc-200 text-xs sm:text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
          >
            <FolderKanban className="w-4 h-4 text-zinc-500" />
            <span>Kategori</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-white border border-zinc-200 text-xs sm:text-sm font-medium text-zinc-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 disabled:opacity-60 transition-colors"
          >
            {isLoggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};

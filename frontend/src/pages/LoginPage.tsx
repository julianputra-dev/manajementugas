import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckSquare, Loader2, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { applyFieldErrors } from '../utils/taskUi';

const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values);
      toast.success('Login berhasil! Selamat datang kembali.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const apiError = extractApiError(error);
      applyFieldErrors(apiError.errors, setError, ['email', 'password']);
      setServerError(apiError.message);
      toast.error(apiError.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-xl border border-zinc-200 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-11 h-11 rounded-lg bg-zinc-900 text-white flex items-center justify-center mb-3.5">
            <CheckSquare className="w-5 h-5 stroke-[1.75]" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Masuk ke Akun</h1>
          <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
            Kelola tugas dan pantau riwayat aktivitas Anda di Task &amp; Activity Tracker.
          </p>
        </div>

        {serverError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-900 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                {...register('email')}
                className={`w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border bg-white text-zinc-900 placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/10'
                }`}
              />
            </div>
            {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-900 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan password Anda"
                {...register('password')}
                className={`w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border bg-white text-zinc-900 placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/10'
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Memproses...
              </>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-700"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, X, Mail, Lock, User, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type Mode = 'signin' | 'signup' | 'reset';

type AuthModalProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultMode?: Mode;
};

type FormState = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialForm: FormState = { name: '', email: '', password: '', confirmPassword: '' };

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function authRequest(endpoint: string, payload: Record<string, string>) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? 'Authentication request failed');
  return data;
}

export function AuthModal({ open = false, onOpenChange = () => {}, defaultMode = 'signin' }: AuthModalProps) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [form, setForm] = useState<FormState>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const title = useMemo(() => {
    if (mode === 'signup') return 'Create your account';
    if (mode === 'reset') return 'Reset your password';
    return 'Welcome back';
  }, [mode]);

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!emailRegex.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (mode !== 'reset' && form.password.trim().length < 8) next.password = 'Use at least 8 characters.';
    if (mode === 'signup' && form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (mode === 'signup' && form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setPending(true);
    try {
      const endpoint = mode === 'signin' ? '/api/auth/sign-in' : mode === 'signup' ? '/api/auth/sign-up' : '/api/auth/reset-password';
      await authRequest(endpoint, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success(mode === 'reset' ? 'Reset link sent.' : mode === 'signup' ? 'Account created.' : 'Signed in successfully.');
      onOpenChange(false);
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setPending(false);
    }
  };

  const fieldClass = 'w-full rounded-md border border-[#E8D8CA] bg-white px-4 py-3 text-sm text-[#4A2F25] outline-none transition focus:border-[#FF6F61]';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.22em] text-[#806A5D]';

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="overflow-hidden rounded-[24px] border border-[#E8D8CA] bg-[#FFF8F0] shadow-[0_24px_80px_rgba(74,47,37,0.18)]"
          >
            <div className="flex items-start justify-between border-b border-[#E8D8CA] px-6 py-5">
              <div className="min-w-0">
                <Dialog.Title className="font-['Outfit'] text-2xl font-light tracking-tight text-[#4A2F25]">{title}</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-[#806A5D]">
                  Secure access for orders, saved items, and faster checkout.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="rounded-md p-2 text-[#806A5D] transition hover:bg-white hover:text-[#4A2F25]">
                  <X className="h-5 w-5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="px-6 pt-5">
              <div className="grid grid-cols-3 gap-2 rounded-md border border-[#E8D8CA] bg-white p-1">
                {(['signin', 'signup', 'reset'] as Mode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={cn(
                      'rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
                      mode === item ? 'bg-[#FF6F61] text-black' : 'text-[#806A5D] hover:bg-[#FFF8F0]'
                    )}
                  >
                    {item === 'signin' ? 'Sign in' : item === 'signup' ? 'Sign up' : 'Reset'}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-6 pb-6 pt-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {mode === 'signup' && (
                    <div>
                      <label className={labelClass}>Name</label>
                      <div className="mt-2 flex items-center gap-3">
                        <User className="h-4 w-4 text-[#806A5D]" />
                        <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={cn(fieldClass, 'flex-1')} placeholder="Your name" />
                      </div>
                      {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Email</label>
                    <div className="mt-2 flex items-center gap-3">
                      <Mail className="h-4 w-4 text-[#806A5D]" />
                      <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className={cn(fieldClass, 'flex-1')} placeholder="name@example.com" inputMode="email" autoComplete="email" />
                    </div>
                    {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
                  </div>

                  {mode !== 'reset' && (
                    <div>
                      <label className={labelClass}>Password</label>
                      <div className="mt-2 flex items-center gap-3">
                        <Lock className="h-4 w-4 text-[#806A5D]" />
                        <input
                          value={form.password}
                          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                          className={cn(fieldClass, 'flex-1')}
                          placeholder="At least 8 characters"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} className="rounded-md p-2 text-[#806A5D] transition hover:bg-[#FFF8F0] hover:text-[#4A2F25]">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.password ? <p className="mt-1 text-xs text-red-600">{errors.password}</p> : null}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div>
                      <label className={labelClass}>Confirm password</label>
                      <input
                        value={form.confirmPassword}
                        onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        className={cn(fieldClass, 'mt-2')}
                        placeholder="Repeat password"
                        type="password"
                        autoComplete="new-password"
                      />
                      {errors.confirmPassword ? <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p> : null}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void submit()}
                    disabled={pending}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#E9564A] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {pending ? <RefreshCw className="h-4 w-4 animate-spin" /> : mode === 'reset' ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    {pending ? 'Please wait' : mode === 'reset' ? 'Send reset link' : mode === 'signup' ? 'Create account' : 'Sign in'}
                  </button>

                  <div className="flex items-center justify-between text-sm text-[#806A5D]">
                    <button type="button" onClick={() => setMode(mode === 'signin' ? 'reset' : 'signin')} className="inline-flex items-center gap-1 font-medium text-[#4A2F25] transition hover:text-[#FF6F61]">
                      <RefreshCw className="h-4 w-4" />
                      {mode === 'signin' ? 'Forgot password?' : 'Back to sign in'}
                    </button>
                    <span className="text-xs uppercase tracking-[0.18em]">NDDN Store</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default AuthModal;
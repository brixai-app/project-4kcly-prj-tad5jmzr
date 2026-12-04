import { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { authClient, signIn, signUp, useSession } from '@/lib/auth-client';

export function AuthModal({
  open = false,
  onOpenChange = () => {},
  defaultMode = 'signin',
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultMode?: 'signin' | 'signup';
}) {
  const session = useSession?.() ?? null;
  const [mode, setMode] = useState<'signin' | 'signup'>(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setMode(defaultMode);
  }, [open, defaultMode]);

  useEffect(() => {
    if (session?.data?.user) onOpenChange(false);
  }, [session, onOpenChange]);

  const emailValid = useMemo(() => /^\S+@\S+\.\S+$/.test(email.trim()), [email]);
  const strength = useMemo(() => {
    const v = password ?? '';
    return [v.length >= 8, /[A-Z]/.test(v), /[a-z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
  }, [password]);
  const passwordValid = strength >= 3;

  const submit = async () => {
    if (!emailValid) return toast.error('Enter a valid email address.');
    if (!passwordValid) return toast.error('Use a stronger password.');
    setLoading(true);
    try {
      const payload = { email: email.trim(), password };
      const res = mode === 'signin' ? await signIn(payload) : await signUp(payload);
      if ((res as any)?.error) throw new Error((res as any)?.error?.message ?? 'Authentication failed.');
      toast.success(mode === 'signin' ? 'Welcome back.' : 'Account created.');
      onOpenChange(false);
      setEmail('');
      setPassword('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 outline-none">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden rounded-[22px] border border-[#D9CFC5] bg-white shadow-[0_24px_80px_rgba(41,38,38,0.16)]"
          >
            <div className="flex items-center justify-between border-b border-[#D9CFC5] px-5 py-4">
              <div className="min-w-0">
                <Dialog.Title className="font-['Outfit'] text-lg font-medium tracking-tight text-[#292626]">
                  {mode === 'signin' ? 'Sign in' : 'Create account'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-[#6F625D]">
                  Access your orders, wishlist, and saved checkout details.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D9CFC5] text-[#292626] transition hover:bg-[#FFF8F0]"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="px-5 pt-5">
              <div className="grid grid-cols-2 gap-2 rounded-md bg-[#FFF8F0] p-1">
                {(['signin', 'signup'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={cn(
                      'rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-widest transition',
                      mode === item ? 'bg-white text-[#292626] shadow-sm' : 'text-[#6F625D]'
                    )}
                  >
                    {item === 'signin' ? 'Sign in' : 'Sign up'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 px-5 py-5">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#6F625D]">Email</span>
                <div className="flex items-center gap-3 rounded-md border border-[#D9CFC5] bg-white px-4 py-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#6F625D]" />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    autoComplete="email"
                    className="w-full bg-transparent text-sm text-[#292626] outline-none placeholder:text-[#A79A93]"
                    placeholder="you@example.com"
                  />
                </div>
                {!emailValid && email.length > 0 ? <p className="mt-2 text-xs text-[#C93E35]">Please enter a valid email.</p> : null}
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#6F625D]">Password</span>
                <div className="flex items-center gap-3 rounded-md border border-[#D9CFC5] bg-white px-4 py-3">
                  <Lock className="h-4 w-4 shrink-0 text-[#6F625D]" />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    className="w-full bg-transparent text-sm text-[#292626] outline-none placeholder:text-[#A79A93]"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6F625D] transition hover:bg-[#FFF8F0]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#6F625D]">
                  <span>{strength < 3 ? 'Use 8+ chars with mixed characters.' : 'Password strength looks good.'}</span>
                  <span>{strength}/5</span>
                </div>
              </label>

              <button
                type="button"
                onClick={submit}
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E94F44] px-4 py-3 text-sm font-semibold uppercase tracking-widest text-black transition hover:bg-[#C93E35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Please wait' : mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>

              <p className="text-center text-xs leading-5 text-[#6F625D]">
                By continuing, you agree to the store terms and privacy policy.
              </p>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default AuthModal;
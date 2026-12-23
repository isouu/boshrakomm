import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface AdminSecuritySettingsProps {
  onPasswordChanged?: (message: string) => void;
}

interface PasswordRecommendation {
  id: string;
  label: string;
  passed: boolean;
}

export function AdminSecuritySettings({ onPasswordChanged }: AdminSecuritySettingsProps) {
  const { changeAdminPassword } = useStore();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const recommendations = useMemo<PasswordRecommendation[]>(
    () => [
      { id: 'len', label: '12 حرفاً على الأقل (مُوصى به)', passed: newPassword.length >= 12 },
      { id: 'upper', label: 'حرف إنجليزي كبير (A–Z) (مُوصى به)', passed: /[A-Z]/.test(newPassword) },
      { id: 'lower', label: 'حرف إنجليزي صغير (a–z) (مُوصى به)', passed: /[a-z]/.test(newPassword) },
      { id: 'digit', label: 'رقم واحد على الأقل (0–9) (مُوصى به)', passed: /\d/.test(newPassword) },
      {
        id: 'symbol',
        label: 'رمز خاص مثل (! @ # $ %) (مُوصى به)',
        passed: /[^A-Za-z0-9\s]/.test(newPassword),
      },
    ],
    [newPassword]
  );

  const passwordsMatch = Boolean(
    newPassword && confirmNewPassword && newPassword === confirmNewPassword
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setError('يرجى تعبئة جميع حقول كلمة المرور.');
      return;
    }

    if (newPassword.length < 8) {
      setError('يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('كلمة المرور الجديدة وتأكيدها غير متطابقين.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('يجب أن تكون كلمة المرور الجديدة مختلفة عن كلمة المرور الحالية.');
      return;
    }

    setLoading(true);
    try {
      const result = await changeAdminPassword(currentPassword, newPassword, confirmNewPassword);
      if (result.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setShowCurrent(false);
        setShowNew(false);
        setShowConfirm(false);
        setSuccess(result.message);
        onPasswordChanged?.(result.message);
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#29182B]">الأمان وتغيير كلمة المرور</h2>
        <p className="mt-1 text-sm text-[#595456]">
          إدارة كلمة مرور المدير وحماية الجلسات النشطة في لوحة الإدارة.
        </p>
      </div>

      <section className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#EAEAEA] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#C5A059]">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#29182B]">تغيير كلمة المرور</h3>
            <p className="text-xs text-[#595456]">
              سيتم إنهاء جميع الجلسات المفتوحة وإلزامك بتسجيل الدخول مجدداً بعد الحفظ.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-5">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-4 py-2.5 text-xs font-medium text-[#8F3D4B]"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="rounded-lg border border-[#E6D9BE] bg-[#FBF8F1] px-4 py-2.5 text-xs font-medium text-[#7A5D24]"
            >
              {success}
            </p>
          )}

          {/* Current Password */}
          <div>
            <label
              htmlFor="admin-current-password"
              className="block text-xs font-semibold text-[#29182B]"
            >
              كلمة المرور الحالية
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-current-password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية"
                className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                required
              />
              <button
                type="button"
                aria-label={showCurrent ? 'إخفاء كلمة المرور الحالية' : 'إظهار كلمة المرور الحالية'}
                aria-pressed={showCurrent}
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="admin-new-password"
              className="block text-xs font-semibold text-[#29182B]"
            >
              كلمة المرور الجديدة
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-new-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة (8 أحرف على الأقل)"
                className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                required
              />
              <button
                type="button"
                aria-label={showNew ? 'إخفاء كلمة المرور الجديدة' : 'إظهار كلمة المرور الجديدة'}
                aria-pressed={showNew}
                onClick={() => setShowNew((v) => !v)}
                className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label
              htmlFor="admin-confirm-password"
              className="block text-xs font-semibold text-[#29182B]"
            >
              تأكيد كلمة المرور الجديدة
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور الجديدة"
                className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                required
              />
              <button
                type="button"
                aria-label={
                  showConfirm
                    ? 'إخفاء تأكيد كلمة المرور الجديدة'
                    : 'إظهار تأكيد كلمة المرور الجديدة'
                }
                aria-pressed={showConfirm}
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmNewPassword && (
              <p
                className={`mt-1.5 text-[11px] font-medium ${
                  passwordsMatch ? 'text-[#2E6A4A]' : 'text-[#8F3D4B]'
                }`}
              >
                {passwordsMatch
                  ? 'كلمة المرور الجديدة وتأكيدها متطابقان.'
                  : 'كلمة المرور الجديدة وتأكيدها غير متطابقين.'}
              </p>
            )}
          </div>

          {/* Non-mandatory strength recommendations */}
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#29182B]">
              <ShieldCheck className="h-4 w-4 text-[#C5A059]" />
              <span>توصيات لكلمة مرور أقوى (اختيارية وليست إلزامية)</span>
            </div>
            <p className="mt-1 text-[11px] text-[#595456]">
              الحد الأدنى الأساسي المطلوب هو 8 أحرف، ويمكنك الحفظ حتى لو لم تتحقق جميع التوصيات أدناه.
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {recommendations.map((rec) => (
                <li
                  key={rec.id}
                  className={`flex items-center gap-2 text-xs ${
                    rec.passed ? 'font-medium text-[#2E6A4A]' : 'text-[#595456]'
                  }`}
                >
                  {rec.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2E6A4A]" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-[#C8C2C4]" />
                  )}
                  <span>{rec.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-lg bg-[#29182B] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#3C253F] disabled:opacity-60"
          >
            {loading ? 'جاري التحديث...' : 'حفظ كلمة المرور الجديدة'}
          </button>
        </form>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, LogOut, Save, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SettingsView({
  permission,
  onRequestPermission,
  onSendTestNotification,
}) {
  const { user, profile, updateProfile, signOut } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [reminderHours, setReminderHours] = useState(24);
  const [browserNotifications, setBrowserNotifications] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || user?.user_metadata?.full_name || '');
    setReminderHours(profile?.reminder_hours_before ?? 24);
    setBrowserNotifications(Boolean(profile?.browser_notifications_enabled));
  }, [profile, user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast({
        title: 'Validation error',
        message: 'Display name cannot be empty.',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      let effectiveBrowserEnabled = browserNotifications;
      if (browserNotifications && permission === 'default') {
        const res = await onRequestPermission();
        if (res !== 'granted') {
          effectiveBrowserEnabled = false;
          setBrowserNotifications(false);
        }
      }

      await updateProfile({
        full_name: fullName.trim(),
        reminder_hours_before: Number(reminderHours),
        browser_notifications_enabled: effectiveBrowserEnabled,
      });

      showToast({
        title: 'Settings saved',
        message: 'Your profile and reminder preferences have been updated.',
        type: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Failed to save settings',
        message: err.message || 'An error occurred.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-3xl space-y-6">
      {/* Profile Settings */}
      <form
        onSubmit={handleSave}
        className="bg-[#172438] border border-white/10 rounded-2xl p-6 space-y-5 shadow-sm"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center">
            <User className="w-5 h-5 text-[#22C55E]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#F8FAFC]">Profile &amp; Preferences</h2>
            <p className="text-xs text-[#94A3B8]">Manage your account details and notification settings.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC]"
              required
            />
          </div>

          <div>
            <label htmlFor="settings-email" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220]/60 border border-white/5 text-sm text-[#94A3B8] cursor-not-allowed"
            />
          </div>
        </div>

        {/* Reminders & Notifications */}
        <div className="pt-4 border-t border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
            <Bell className="w-4 h-4 text-[#22C55E]" />
            <span>Deadline Reminders</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label htmlFor="settings-reminder-hours" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                Remind Me Before Deadline
              </label>
              <select
                id="settings-reminder-hours"
                value={reminderHours}
                onChange={(e) => setReminderHours(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] cursor-pointer"
              >
                <option value={1}>1 hour before</option>
                <option value={6}>6 hours before</option>
                <option value={12}>12 hours before</option>
                <option value={24}>24 hours before</option>
                <option value={48}>48 hours before</option>
              </select>
            </div>

            <div className="bg-[#111C2E] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#F8FAFC]">Browser Notifications</p>
                <p className="text-xs text-[#94A3B8]">
                  Permission:{' '}
                  <span className="text-[#86EFAC] font-medium capitalize">{permission}</span>
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Enable browser notifications"
                checked={browserNotifications}
                onChange={(e) => setBrowserNotifications(e.target.checked)}
                disabled={permission === 'denied' || permission === 'unsupported'}
                className="w-5 h-5 accent-[#22C55E] rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {permission === 'default' && (
              <button
                type="button"
                onClick={onRequestPermission}
                className="px-3.5 py-2 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] border border-white/10 text-xs font-semibold text-[#86EFAC] cursor-pointer"
              >
                Grant Browser Notification Permission
              </button>
            )}
            {permission === 'granted' && (
              <button
                type="button"
                onClick={onSendTestNotification}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] border border-white/10 text-xs font-semibold text-[#86EFAC] cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Send Test Notification
              </button>
            )}
            {permission === 'denied' && (
              <p className="text-xs text-orange-300">
                Browser notifications are blocked in your browser settings. In-app reminders remain active as a fallback.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-white/10">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Security & Session */}
      <div className="bg-[#172438] border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#86EFAC]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#F8FAFC]">Account Session</h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Your data is isolated and protected with Supabase Row Level Security.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-sm font-semibold transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </section>
  );
}

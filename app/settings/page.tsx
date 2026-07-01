"use client";

// Account settings — display name / email updates, subscription management,
// account deletion.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase";

export default function SettingsPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!supabase) {
      setLoaded(true);
      return;
    }
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setEmail(user.email ?? "");
        setDisplayName((user.user_metadata?.display_name as string) ?? "");
      }
      setLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!supabase) {
      setMessage("Demo mode — profile changes need Supabase configured.");
      return;
    }
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.auth.updateUser({
      email: email || undefined,
      data: { display_name: displayName },
    });
    if (!error && user) {
      await supabase
        .from("profiles")
        .update({ display_name: displayName, email })
        .eq("id", user.id);
    }
    setBusy(false);
    setMessage(error ? error.message : "Saved. Email changes require confirmation.");
  };

  const openPortal = async () => {
    setBusy(true);
    const res = await fetch("/api/create-portal", { method: "POST" });
    const data = await res.json();
    setBusy(false);
    if (data.url) window.location.href = data.url;
    else setMessage(data.error ?? "Billing portal is not configured yet.");
  };

  const deleteAccount = async () => {
    if (!supabase) {
      localStorage.clear();
      setMessage("Demo mode — local data cleared.");
      setConfirmDelete(false);
      return;
    }
    setBusy(true);
    const res = await fetch("/api/delete-account", { method: "POST" });
    setBusy(false);
    if (res.ok) {
      await supabase.auth.signOut();
      router.push("/");
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error ?? "Could not delete account — contact support.");
    }
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
    router.push("/");
  };

  return (
    <div className="max-w-xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-2xl font-bold">Settings</h1>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-7 space-y-6"
      >
        {/* Profile */}
        <form onSubmit={saveProfile} className="panel p-6 space-y-4">
          <h2 className="font-display font-semibold text-sm uppercase tracking-widest text-ink-muted">
            Profile
          </h2>
          {!loaded ? (
            <>
              <div className="skeleton h-10" />
              <div className="skeleton h-10" />
            </>
          ) : (
            <>
              <div>
                <label className="text-xs text-ink-muted">Display name</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input-dark mt-1.5"
                  placeholder="Your table name"
                />
              </div>
              <div>
                <label className="text-xs text-ink-muted">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-dark mt-1.5"
                  placeholder="you@example.com"
                />
              </div>
            </>
          )}
          <button type="submit" disabled={busy} className="btn-primary">
            Save changes
          </button>
        </form>

        {/* Subscription */}
        <div className="panel p-6">
          <h2 className="font-display font-semibold text-sm uppercase tracking-widest text-ink-muted">
            Subscription
          </h2>
          <p className="mt-3 text-sm text-ink-muted">
            Update payment method, view invoices, or cancel via the Stripe
            customer portal.
          </p>
          <button onClick={openPortal} disabled={busy} className="btn-ghost mt-4">
            Manage subscription
          </button>
        </div>

        {/* Danger zone */}
        <div className="panel p-6 border-danger/20">
          <h2 className="font-display font-semibold text-sm uppercase tracking-widest text-danger">
            Danger zone
          </h2>
          <p className="mt-3 text-sm text-ink-muted">
            Deleting your account removes your profile, session history and
            reviews permanently.
          </p>
          {confirmDelete ? (
            <div className="mt-4 flex gap-3">
              <button
                onClick={deleteAccount}
                disabled={busy}
                className="rounded-lg bg-danger px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition"
              >
                Yes, delete everything
              </button>
              <button onClick={() => setConfirmDelete(false)} className="btn-ghost">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="mt-4 rounded-lg border border-danger/40 px-5 py-2.5 text-sm font-medium text-danger hover:bg-danger/10 transition"
            >
              Delete account
            </button>
          )}
        </div>

        <div className="text-center">
          <button onClick={signOut} className="text-xs text-ink-muted hover:text-ink underline underline-offset-2">
            Sign out
          </button>
        </div>

        {message && (
          <p className="text-center text-xs text-gold bg-gold/5 border border-gold/20 rounded-lg px-4 py-2.5">
            {message}
          </p>
        )}
      </motion.div>
    </div>
  );
}

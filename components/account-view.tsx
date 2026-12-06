"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAuthProvider, notifyAuthChange } from "@/lib/auth";
import { canAccess } from "@/lib/auth/guard";
import type { Session } from "@/lib/auth/types";
import type { Dictionary } from "@/lib/i18n/config";

export function AccountView({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthProvider()
      .getSession()
      .then((value) => {
        if (active) {
          setSession(value);
          setReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) return <div className="h-40 animate-pulse rounded-xl border border-line bg-surface" />;

  if (!session) {
    return <p className="rounded-xl border border-line bg-surface p-8 text-sm text-muted">{dict.account.guestHint}</p>;
  }

  const rows = [
    [dict.login.nameLabel, session.user.displayName],
    [dict.account.role, session.user.role],
    [dict.account.subject, session.user.ssoSubject ?? "—"],
    [dict.account.email, session.user.email ?? "—"],
  ];

  return (
    <div className="rounded-xl border border-line bg-surface p-8">
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:gap-8">
            <dt className="w-32 shrink-0 text-xs text-muted">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 rounded-lg bg-code-bg px-4 py-3 text-xs text-muted">
        teacher/admin: {canAccess(session, ["teacher", "admin"]) ? "allowed" : "denied"}
      </div>
      <button
        type="button"
        onClick={async () => {
          await getAuthProvider().signOut();
          setSession(null);
          notifyAuthChange();
          router.refresh();
        }}
        className="mt-8 rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
      >
        {dict.nav.logout}
      </button>
    </div>
  );
}

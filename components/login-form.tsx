"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { getAuthProvider, notifyAuthChange } from "@/lib/auth";
import type { Role, Session } from "@/lib/auth/types";
import type { Dictionary, Locale } from "@/lib/i18n/config";

const roles: Role[] = ["guest", "student", "teacher", "admin"];

export function LoginForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("guest");
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthProvider()
      .getSession()
      .then((value) => {
        if (active) setSession(value);
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const provider = getAuthProvider();
      const next = await provider.signIn(name.trim() || dict.login.namePlaceholder, role);
      setSession(next);
      notifyAuthChange();
      const destination = searchParams.get("next");
      if (destination?.startsWith("/")) router.push(destination);
      else router.refresh();
    } finally {
      setBusy(false);
    }
  };

  if (session) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">{dict.login.signedInAs}</p>
        <p className="mt-3 text-2xl font-medium">{session.user.displayName}</p>
        <p className="mt-2 text-sm text-muted">{session.user.role}</p>
        <p className="mt-6 text-xs text-muted">{dict.login.demoNote}</p>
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
          {dict.login.logout}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-surface p-8">
      <label className="block text-xs uppercase tracking-[0.2em] text-muted" htmlFor="displayName">
        {dict.login.nameLabel}
      </label>
      <input
        id="displayName"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={dict.login.namePlaceholder}
        className="mt-3 w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
      />
      <label className="mt-6 block text-xs uppercase tracking-[0.2em] text-muted" htmlFor="role">
        {dict.login.roleLabel}
      </label>
      <select
        id="role"
        value={role}
        onChange={(event) => setRole(event.target.value as Role)}
        className="mt-3 w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
      >
        {roles.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={busy}
        className="mt-8 rounded-full bg-accent px-7 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {busy ? dict.login.signingIn : dict.login.signIn}
      </button>
      <p className="mt-6 text-xs text-muted">{dict.login.mockHint}</p>
      <p className="mt-1 text-[11px] text-muted">locale: {locale}</p>
    </form>
  );
}

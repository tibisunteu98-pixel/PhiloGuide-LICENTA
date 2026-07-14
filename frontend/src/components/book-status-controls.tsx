"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateBookStatusAction } from "@/app/recommendation-actions";
import type { BookStatus } from "@/lib/recommendation-store";
import { useAuth } from "@/components/auth-provider";

export function BookStatusControls({ sourceId, initialStatus = null, allowRemove = false }: { sourceId: string; initialStatus?: BookStatus | null; allowRemove?: boolean }) {
  const { user } = useAuth();
  const [state, action, pending] = useActionState(updateBookStatusAction, { status: initialStatus, message: "" });
  if (!user) return <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-indigo-700 underline">Autentifica-te pentru a salva cartea</Link>;
  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="sourceId" value={sourceId} />
      <div className="flex flex-wrap gap-2">
        <button name="intent" value="want_to_read" disabled={pending} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${state.status === "want_to_read" ? "border-indigo-700 bg-indigo-50 text-indigo-800" : "border-stone-300 bg-white text-stone-700"}`}>Vreau sa citesc</button>
        <button name="intent" value="read" disabled={pending} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${state.status === "read" ? "border-green-700 bg-green-50 text-green-800" : "border-stone-300 bg-white text-stone-700"}`}>Am citit</button>
        {allowRemove && state.status ? <button name="intent" value="remove" disabled={pending} className="rounded-lg px-3 py-2 text-xs font-semibold text-red-700 underline">Elimina din Cartile mele</button> : null}
      </div>
      {state.message ? <p className="mt-2 text-xs text-stone-600" aria-live="polite">{state.message}</p> : null}
    </form>
  );
}

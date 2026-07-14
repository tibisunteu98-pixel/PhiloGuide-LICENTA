"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-session";
import { db } from "@/lib/db/client";
import { sourceCatalog } from "@/data/sources";
import { BookStatus, removeUserBook, setUserBookStatus } from "@/lib/recommendation-store";

export type BookActionState = { status: BookStatus | null; message: string };
const sourceIds = new Set(sourceCatalog.map((source) => source.id));

export async function updateBookStatusAction(previous: BookActionState, formData: FormData): Promise<BookActionState> {
  const user = await requireUser();
  const sourceId = String(formData.get("sourceId") ?? "");
  const intent = String(formData.get("intent") ?? "");
  if (!sourceIds.has(sourceId)) return { ...previous, message: "Cartea nu exista in catalog." };
  if (intent === "remove") {
    removeUserBook(db, user.id, sourceId);
    revalidatePath("/profile");
    return { status: null, message: "Cartea a fost eliminata din Cartile mele." };
  }
  if (intent !== "want_to_read" && intent !== "read") return { ...previous, message: "Stare invalida." };
  setUserBookStatus(db, { userId: user.id, sourceId, status: intent });
  revalidatePath("/profile");
  return { status: intent, message: intent === "read" ? "Marcata ca citita." : "Adaugata la Vreau sa citesc." };
}

"use client";

import { deleteEvent } from "@/actions/events";

export function DeleteEventButton({ eventId }: { eventId: string }) {
  return (
    <form
      action={deleteEvent.bind(null, eventId)}
      onSubmit={(e) => {
        if (!confirm("Usunąć tę imprezę? Tej operacji nie można odwrócić.")) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded border border-red-300 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
      >
        Usuń
      </button>
    </form>
  );
}

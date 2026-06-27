"use client";

import { deleteEvent } from "@/actions/events";
import { buttonDanger } from "@/lib/ui";
import { TrashIcon } from "./icons";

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
      <button type="submit" className={buttonDanger}>
        <TrashIcon />
        Usuń
      </button>
    </form>
  );
}

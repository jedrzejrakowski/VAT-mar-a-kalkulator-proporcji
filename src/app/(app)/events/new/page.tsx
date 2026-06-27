import { EventForm } from "@/components/EventForm";

export default function NewEventPage() {
  return (
    <div className="space-y-3">
      <h1 className="border border-app-border bg-app-row-alt px-3 py-2 text-sm font-bold uppercase tracking-wide text-app-text">
        Nowa impreza
      </h1>
      <EventForm mode="create" />
    </div>
  );
}

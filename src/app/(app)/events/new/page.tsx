import { EventForm } from "@/components/EventForm";

export default function NewEventPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nowa impreza</h1>
      <EventForm mode="create" />
    </div>
  );
}

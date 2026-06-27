import { LogoutIcon } from "./icons";

export function LogoutButton() {
  return (
    <form action="/logout" method="POST">
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 border border-white/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white hover:bg-white/10"
      >
        <LogoutIcon />
        Wyloguj
      </button>
    </form>
  );
}

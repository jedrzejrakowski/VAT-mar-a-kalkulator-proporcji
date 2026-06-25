export function LogoutButton() {
  return (
    <form action="/logout" method="POST">
      <button
        type="submit"
        className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
      >
        Wyloguj
      </button>
    </form>
  );
}

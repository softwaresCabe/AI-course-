'use client';

export default function Logout() {
  function forgetDrafts() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('ws_draft:')) localStorage.removeItem(key);
      }
    } catch {
      // Storage may be blocked. Still submit the server-side logout.
    }
  }
  return (
    <form action="/api/auth/logout" method="post" onSubmit={forgetDrafts} className="flex flex-wrap gap-2">
      <button className="btn-ghost">Sign out</button>
      <button name="everywhere" value="1" className="text-sm underline">Sign out everywhere</button>
    </form>
  );
}

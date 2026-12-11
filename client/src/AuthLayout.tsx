import { Outlet } from "react-router";

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-200">
      <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-6">
        <Outlet />
      </div>
    </div>
  );
}

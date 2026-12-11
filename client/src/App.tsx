import { Link } from "react-router";
import { useAuth } from "./AuthContext"
import { Logout } from "./Logout";

function App() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold tracking-wide text-slate-50">Hello {user?.username}</h1>
        <div className="flex items-center gap-4">
          {user.role === "admin" && (
            <Link to="/admin/panel" className="rounded text-sm text-sky-400 underline underline-offset-4 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
              Admin Panel
            </Link>
          )}
          <Logout />
        </div>
      </header>
    </div>
  );

}

export default App

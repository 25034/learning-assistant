import { Link } from "react-router";
import { useAuth } from "./AuthContext"
import { Logout } from "./Logout";

function App() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl text-violet-400">Hello {user?.username}</h1>
        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link to="/admin/panel" className="text-sm text-sky-400 underline underline-offset-2 hover:text-sky-300">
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

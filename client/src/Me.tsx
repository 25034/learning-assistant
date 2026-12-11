import { useAuth } from "./AuthContext";

export function Me() {
  const { user } = useAuth();

  return (
    <div>
      {!user && (
        <h1 className="text-sm text-red-400">Unauthorised</h1>
      )}
      <h1 className="text-xl font-bold text-slate-50">Hello {user.username}</h1>
    </div>
  );
}

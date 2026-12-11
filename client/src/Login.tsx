import { useState, type SubmitEvent } from "react";
import { Input } from "./Input";
import axios from "axios";
import { useAuth } from "./AuthContext";

export function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(username, password);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(JSON.stringify(err.response?.data));
      } else {
        setError("Error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-slate-50">Login</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <Input
          label="Username"
          id="username"
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
        />

        <Input
          label="Password"
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-sky-500 px-4 py-2 font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

    </div>
  );
}

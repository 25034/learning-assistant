import { useState, type SubmitEvent } from "react";
import { Input } from "./Input";
import axios from "axios";

export function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Password fields do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await axios.post("/api/register", { username, password });
      console.log(result);
      setResult(JSON.stringify(result.data));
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
    <div className="w-full max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-sky-400 mb-4">Register</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {error && (
          <p
            role="alert"
            className="rounded-md border border-red-500 bg-red-950 px-3 py-2 text-sm text-red-200"
          >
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
          className="px-3 py-2 rounded bg-slate-900 border border-slate-200/20 text-slate-200 focus:outline-none focus:border-sky-400"
        />

        <Input
          label="Password"
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="px-3 py-2 rounded bg-slate-900 border border-slate-200/20 text-slate-200 focus:outline-none focus:border-sky-400"
        />

        <Input
          label="Confirm Password"
          id="confirm"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="px-3 py-2 rounded bg-slate-900 border border-slate-200/20 text-slate-200 focus:outline-none focus:border-sky-400"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-md bg-sky-400 px-4 py-2 font-semibold text-slate-950 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

      </form>

      {result && (
        <p className="mt-4 text-xs text-violet-400 break-all">
          Result: {result}
        </p>
      )}
    </div>
  );
}

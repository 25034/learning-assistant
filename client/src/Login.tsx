import { useState, type SubmitEvent } from "react";
import axios from "axios";

export function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError(null);

    setLoading(true);

    try {
      const result = await axios.post("/api/login", { username, password });
      console.log(result);
      setResult(JSON.stringify(result.data));
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError("Error")
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-red-500">LOGIN</h1>
      <form onSubmit={handleSubmit} className="">

        {error && (
          <div className="text-red-500">
            {error}
          </div>
        )}

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>

      </form>

      <h1>result: {result}</h1>
    </>
  );
}


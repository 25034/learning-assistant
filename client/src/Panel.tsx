import axios from "axios"
import { useEffect, useState, type SubmitEvent } from "react";
import { Input } from "./Input";
import { Link } from "react-router";

interface Topic {
  id: string;
  name: string;
  is_active: boolean;
}

export function Panel() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState("");
  const [name, setName] = useState("");

  async function getTopics() {
    try {
      const response = await axios.get('/api/admin/topics');
      setTopics(response.data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    getTopics();
  }, [])

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError(null);

    setLoading(true);

    try {
      const response = await axios.post<{ message: string; topic: Topic }>("/api/admin/topics", { name });
      setTopics((prev) => [...prev, response.data.topic]);
      setName("");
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
    <div className="mx-auto max-w-3xl p-6">
      <header>
        <h1>ADMIN PANEL</h1>
        <Link
          to="/"
          className="text-sm text-sky-400 underline -underline-offset-2 hover:text-sky-300">
          Home
        </Link>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-500 bg-red-950 px-3 py-2 text-sm text-red-200"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-700 bg-slate-950 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-100">Topics</h2>
            <span className="text-xs text-slate-400">{topics.length} total</span>
          </div>

          {topics.length === 0 ? (
            <p className="text-sm text-slate-400">No topics</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {topics.map((topic) => (
                <li
                  key={topic.id}
                  className="flex items-center justify-between rounded-md border border-slate-700 bg-slate-900 px-3 py-2"
                >
                  <span className="text-slate-200">{topic.name}</span>
                  {!topic.is_active && (
                    <span className="text-xs text-slate-500">inactive</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="h-fit rounded-lg border border-slate-700 bg-slate-950 p-4">
          <h2 className="mb-3 text-lg font-semibold text-slate-100">Add topic</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Topic name"
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-sky-400 px-4 py-2 font-semibold text-slate-950 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating topic..." : "Add topic"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

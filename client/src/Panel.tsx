import axios from "axios"
import { useEffect, useState, type SubmitEvent } from "react";
import { Input } from "./Input";
import { Link } from "react-router";
import { getErrorMessage } from "./getErrorMessage";

interface Topic {
  id: string;
  name: string;
  is_active: boolean;
}

export function Panel() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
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
  }, []);

  async function updateTopic(id: string, changes: Partial<Pick<Topic, "name" | "is_active">>) {
    try {
      const response = await axios.patch<{ message: string; topic: Topic }>(`/api/admin/topics/${id}`, changes);

      setTopics((prev) =>
        prev.map((t) =>
          t.id === id ? response.data.topic : t
        )
      );

    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post<{ message: string; topic: Topic }>("/api/admin/topics", { name });
      setTopics((prev) => [...prev, response.data.topic]);
      setName("");
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold tracking-wide text-slate-50">ADMIN PANEL</h1>
        <Link
          to="/"
          className="rounded text-sm text-sky-400 underline underline-offset-4 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
          Home
        </Link>
      </header>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-black/20">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-slate-100">Topics</h2>
            <span className="text-xs text-slate-400">{topics.length} total</span>
          </div>

          {topics.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-700 px-4 py-8 text-center text-sm text-slate-400">No topics</p>
          ) : (
            <ul className="flex max-h-112 flex-col gap-2 overflow-y-auto pr-1">
              {topics.map((topic) => (
                <li
                  key={topic.id}
                  className="flex items-center justify-between rounded-lg border border-slate-700/60 bg-slate-800/60 px-3 py-2.5 transition-colors hover:border-slate-600"
                >
                  <span className={topic.is_active ? "text-slate-200" : "text-slate-500"}>{topic.name}</span>
                  {!topic.is_active && (
                    <span className="rounded-full bg-slate-700/60 px-2 py-0.5 text-xs font-medium text-slate-300 ring-1 ring-slate-600 ring-inset">inactive</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="order-first self-start rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-black/20 md:order-0">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">Add topic</h2>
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
              className="rounded-lg bg-sky-500 px-4 py-2 font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Add topic
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

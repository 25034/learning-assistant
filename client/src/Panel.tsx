import axios from "axios"
import { useEffect, useState, type SubmitEvent } from "react";
import { Input } from "./Input";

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
    <div>
      <h1>ADMIN PANEL</h1>

      <ul>
        {topics.map((topic) => (
          <li key={topic.id}>{topic.name}</li>
        ))}
      </ul>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-500 bg-red-950 px-3 py-2 text-sm text-red-200"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <Input
          label="Topic Name"
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className=""
        />

        <button
          type="submit"
          disabled={loading}
          className=""
        >
          {loading ? "Creating topic..." : "Add topic"}
        </button>
      </form>

    </div>
  )
}

import axios from "axios";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getErrorMessage } from "../getErrorMessage";
import { InactiveBadge } from "./InactiveBadge";
import { QuestionForm } from "./QuestionForm";
import { QuestionCard, type Question } from "./QuestionCard";
import type { Topic } from "./TopicRow";

interface QuestionListProps {
  topic: Topic;
}

export function QuestionList({ topic }: QuestionListProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function getQuestions() {
      try {
        const response = await axios.get<Question[]>(`/api/admin/topics/${topic.id}/questions`);
        if (!ignore) setQuestions(response.data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    getQuestions();

    return () => {
      ignore = true;
    };
  }, [topic.id]);

  function handleCreated(question: Question) {
    setQuestions((prev) => [question, ...prev]);
    setShowForm(false);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-100">{topic.name}</h2>
          {!topic.is_active && <InactiveBadge />}
        </div>

        <div className="flex items-center gap-3">
          {!loading && (
            <span className="text-xs text-slate-400">
              {questions.length} {questions.length === 1 ? "question" : "questions"}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={showForm || loading || error !== null}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={16} /> Add question
          </button>
        </div>
      </div>

      {showForm && (
        <QuestionForm
          topicId={topic.id}
          onCreated={handleCreated}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loading ? (
        <p className="text-sm text-slate-400">Loading questions...</p>
      ) : error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      ) : questions.length === 0 ? (
        !showForm && (
          <p className="rounded-xl border border-dashed border-slate-700 px-4 py-16 text-center text-sm text-slate-400">
            No questions yet
          </p>
        )
      ) : (
        <ul className="flex flex-col gap-4">
          {questions.map((question) => (
            <QuestionCard key={question.id} question={question} />
          ))}
        </ul>
      )}
    </div>
  );
}

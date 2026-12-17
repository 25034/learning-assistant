import axios from "axios";
import { useState, type SubmitEvent } from "react";
import { Plus, X } from "lucide-react";
import { IconButton } from "./IconButton";
import { inputClassName } from "./Input";
import { getErrorMessage, getFieldErrors, type FieldErrors } from "../getErrorMessage";
import type { Question } from "./QuestionCard";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

interface QuestionFormProps {
  topicId: string;
  onCreated: (question: Question) => void;
  onCancel: () => void;
}

export function QuestionForm({ topicId, onCreated, onCancel }: QuestionFormProps) {
  const [prompt, setPrompt] = useState("");
  const [explanation, setExplanation] = useState("");
  const [difficulty, setDifficulty] = useState(1);
  const [labels, setLabels] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const promptError = fieldErrors.prompt?.[0];
  const explanationError = fieldErrors.explanation?.[0];
  const optionsError = fieldErrors.options?.[0];
  const showGeneralError = error && !promptError && !explanationError && !optionsError;

  function updateLabel(index: number, value: string) {
    setLabels((prev) => prev.map((label, i) => (i === index ? value : label)));
  }

  function addOption() {
    setLabels((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    setLabels((prev) => prev.filter((_, i) => i !== index));

    if (correctIndex === index) {
      setCorrectIndex(null);
    } else if (correctIndex !== null && index < correctIndex) {
      setCorrectIndex(correctIndex - 1);
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    if (correctIndex === null) {
      setError("Choose the correct answer");
      setFieldErrors({});
      return;
    }

    setSaving(true);

    try {
      const response = await axios.post<{ message: string; question: Question }>(
        `/api/admin/topics/${topicId}/questions`,
        {
          prompt,
          explanation: explanation.trim() || undefined,
          difficulty,
          options: labels.map((label, i) => ({ label, is_correct: i === correctIndex })),
        }
      );
      onCreated(response.data.question);
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 flex flex-col gap-4 rounded-xl border border-sky-500/40 bg-slate-900 p-5 shadow-lg shadow-black/20"
    >
      <h3 className="font-semibold text-slate-100">New question</h3>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-question-prompt" className="text-sm font-medium text-slate-300">
          Question
        </label>
        <textarea
          id="new-question-prompt"
          rows={2}
          required
          maxLength={500}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          aria-invalid={promptError ? true : undefined}
          className={`${inputClassName} resize-y`}
        />
        {promptError && <p className="text-sm text-red-400">{promptError}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-question-explanation" className="text-sm font-medium text-slate-300">
          Explanation <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id="new-question-explanation"
          rows={2}
          maxLength={1000}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          aria-invalid={explanationError ? true : undefined}
          className={`${inputClassName} resize-y`}
        />
        {explanationError && <p className="text-sm text-red-400">{explanationError}</p>}
      </div>

      <div className="flex w-40 flex-col gap-1.5">
        <label htmlFor="new-question-difficulty" className="text-sm font-medium text-slate-300">
          Difficulty
        </label>
        <select
          id="new-question-difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(Number(e.target.value))}
          className={inputClassName}
        >
          {[1, 2, 3, 4, 5].map((level) => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium text-slate-300">
          Options <span className="font-normal text-slate-500">(select the correct answer)</span>
        </legend>

        {labels.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="radio"
              name="new-question-correct"
              checked={correctIndex === i}
              onChange={() => setCorrectIndex(i)}
              aria-label={`Mark option ${i + 1} as correct`}
              className="size-4 shrink-0 cursor-pointer accent-emerald-500"
            />
            <input
              type="text"
              required
              maxLength={200}
              value={label}
              onChange={(e) => updateLabel(i, e.target.value)}
              aria-label={`Option ${i + 1}`}
              className={`${inputClassName} min-w-0 flex-1 py-1.5`}
            />
            <IconButton
              label={`Remove option ${i + 1}`}
              onClick={() => removeOption(i)}
              disabled={labels.length <= MIN_OPTIONS}
            >
              <X size={16} />
            </IconButton>
          </div>
        ))}

        {labels.length < MAX_OPTIONS && (
          <button
            type="button"
            onClick={addOption}
            className="flex w-fit cursor-pointer items-center gap-1 rounded text-sm text-sky-400 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <Plus size={16} /> Add option
          </button>
        )}

        {optionsError && <p className="text-sm text-red-400">{optionsError}</p>}
      </fieldset>

      {showGeneralError && (
        <p role="alert" className="text-sm text-red-400">{error}</p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          aria-busy={saving}
          className="cursor-pointer rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Create question
        </button>
      </div>
    </form>
  );
}

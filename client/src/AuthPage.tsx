import { useState } from "react";
import { Login } from "./Login";
import { Register } from "./Register";
import { Me } from "./Me";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-200">
      <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-6">
        {mode === "login" ? <Login /> : <Register />}

        <p className="mt-6 text-sm text-slate-400">
          {mode === "login" ? "No account yet? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="font-medium text-sky-400 underline underline-offset-2 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {mode === "login" ? "Register" : "Log in"}
          </button>
        </p>
        <Me />
      </div>
    </div>
  );
}


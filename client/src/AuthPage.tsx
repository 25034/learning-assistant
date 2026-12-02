import { useState } from "react";
import { Login } from "./Login";
import { Register } from "./Register";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <>
      <button onClick={() => setMode(mode == "login" ? "register" : "login")}>LOGIN/REGISTER</button>

      {mode === "login" ? <Login /> : <Register />}
    </>
  );
}

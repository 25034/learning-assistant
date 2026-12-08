import { useState } from "react";
import { Login } from "./Login";
import { Register } from "./Register";
import { Logout } from "./Logout";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <>
      <button onClick={() => setMode(mode == "login" ? "register" : "login")}>LOGIN/REGISTER</button>

      {mode === "login" ? <Login /> : <Register />}

      <Logout />
    </>
  );
}

import axios from "axios";
import { useState, useEffect } from "react";

export function Me() {
  const [user, setUser] = useState("");
  const [error, setError] = useState<string | null>(null);

  const get_data = async () => {
    try {
      const response = await axios.get('/api/me');
      console.log(response.data);
      setUser(response.data.username);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError("Unauthorized")
      }
    }
  }

  useEffect(() => {
    get_data();
  }, [user])

  return (
    <div>
      {error && (
        <h1 className="text-red-500">{error}</h1>
      )}
      <h1 className="text-violet-400">Hello {user}!</h1>
    </div>
  );
}

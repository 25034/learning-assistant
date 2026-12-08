import axios from "axios"

export function Logout() {
  async function handleLogout() {
    const response = await axios.post('/api/logout');
    console.log(response);
  }

  return (
    <button onClick={handleLogout} className="text-red-500">Logout</button>
  )
}

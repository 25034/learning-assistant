import axios from "axios"

export function Logout() {
  async function handleLogout() {
    const response = await axios.post('/api/logout');
    console.log(response);
  }

  return (
    <button
      onClick={handleLogout}
      className="px-3 py-1.5 text-sm rounded border border-violet-400/50 text-violet-400 hover:bg-violet-400/10 transition cursor-pointer"
    >
      Logout
    </button>
  )
}

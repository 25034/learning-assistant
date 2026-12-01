import { useEffect, useState } from 'react'
import axios from 'axios'
import { Register } from './Register.tsx'
import { AuthPage } from './AuthPage.tsx'

function App() {
  const [count, setCount] = useState(0)

  const get_data = async () => {
    const response = await axios.get('/api');
    console.log(response.data);
  }

  useEffect(() => {
    get_data();
  }, [count])

  return (
    <>
      <AuthPage />
    </>
  );

}

export default App

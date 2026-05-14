import { useState } from "react"
import { useNavigate } from "react-router-dom"

import Navbar from "../components/Navbar"
import API_URL from "../services/api"

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function handleLogin(event) {
    event.preventDefault()

    const response = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password
      })
    })

    const data = await response.json()

    if (response.ok) {
      localStorage.setItem("user", JSON.stringify(data.user))
      navigate("/")
    } else {
      alert("Credenciales inválidas")
    }
  }

  return (
    <>
      <Navbar />

      <main className="form-page">
        <form onSubmit={handleLogin} className="upload-form">
          <h1>Login</h1>

          <input
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button type="submit">Ingresar</button>
        </form>
      </main>
    </>
  )
}

export default Login
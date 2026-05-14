import { useState } from "react"
import { useNavigate } from "react-router-dom"

import Navbar from "../components/Navbar"
import API_URL from "../services/api"

function Register() {
  const navigate = useNavigate()

  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function handleRegister(event) {
    event.preventDefault()

    const response = await fetch(`${API_URL}/users/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username,
        email,
        password
      })
    })

    const data = await response.json()

    if (response.ok) {
      localStorage.setItem("user", JSON.stringify(data.user))
      navigate("/")
    } else {
      alert("Error al crear usuario")
    }
  }

  return (
    <>
      <Navbar />

      <main className="form-page">
        <form onSubmit={handleRegister} className="upload-form">
          <h1>Registro</h1>

          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />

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

          <button type="submit">Crear cuenta</button>
        </form>
      </main>
    </>
  )
}

export default Register
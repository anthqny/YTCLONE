import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

import Navbar from "../components/Navbar"
import API_URL from "../services/api"

function Upload() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user"))

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [categories, setCategories] = useState([])
  const [video, setVideo] = useState(null)
  const [thumbnail, setThumbnail] = useState(null)

  useEffect(() => {
    if (!user) {
      alert("Debes iniciar sesión para subir videos")
      navigate("/login")
      return
    }

    async function loadCategories() {
      const response = await fetch(`${API_URL}/categories/`)
      const data = await response.json()
      setCategories(data)
    }

    loadCategories()
  }, [])

  async function handleUpload(event) {
    event.preventDefault()

    if (!video || !thumbnail || !categoryId) {
      alert("Completa todos los campos")
      return
    }

    const formData = new FormData()
    formData.append("title", title)
    formData.append("description", description)
    formData.append("user_id", user.id)
    formData.append("category_id", categoryId)
    formData.append("video", video)
    formData.append("thumbnail", thumbnail)

    const response = await fetch(`${API_URL}/videos/upload`, {
      method: "POST",
      body: formData
    })

    if (response.ok) {
      alert("Video subido correctamente")
      navigate("/")
    } else {
      alert("Error al subir video")
    }
  }

  return (
    <>
      <Navbar />

      <main className="form-page">
        <form className="upload-form" onSubmit={handleUpload}>
          <h1>Subir video</h1>

          <input
            type="text"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Selecciona categoría</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>Video</label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideo(e.target.files[0])}
          />

          <label>Thumbnail</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setThumbnail(e.target.files[0])}
          />

          <button type="submit">Subir</button>
        </form>
      </main>
    </>
  )
}

export default Upload
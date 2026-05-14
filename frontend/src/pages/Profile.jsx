import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

import Navbar from "../components/Navbar"
import VideoCard from "../components/VideoCard"
import API_URL from "../services/api"

function Profile() {
  const { id } = useParams()
  const loggedUser = JSON.parse(localStorage.getItem("user"))

  const [profile, setProfile] = useState(null)
  const [videos, setVideos] = useState([])
  const [image, setImage] = useState(null)

  async function loadProfile() {
    const response = await fetch(`${API_URL}/users/${id}`)
    const data = await response.json()
    setProfile(data)
  }

  async function loadVideos() {
    const response = await fetch(`${API_URL}/users/${id}/videos`)
    const data = await response.json()
    setVideos(data)
  }

  async function updateImage(event) {
    event.preventDefault()

    const formData = new FormData()
    formData.append("image", image)

    const response = await fetch(`${API_URL}/users/${id}/profile-image`, {
      method: "PUT",
      body: formData
    })

    if (response.ok) {
      alert("Imagen actualizada")
      loadProfile()
    }
  }

  useEffect(() => {
    loadProfile()
    loadVideos()
  }, [id])

  if (!profile) {
    return <p>Cargando...</p>
  }

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <section className="profile-header">
          <img
            className="profile-avatar"
            src={profile.profile_image || "https://via.placeholder.com/120"}
            alt={profile.username}
          />

          <div>
            <h1>{profile.username}</h1>
            <p>{profile.email}</p>
          </div>
        </section>

        {loggedUser && loggedUser.id === Number(id) && (
          <form onSubmit={updateImage} className="upload-form">
            <h2>Personalizar perfil</h2>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />

            <button type="submit">Actualizar imagen</button>
          </form>
        )}

        <h2>Videos subidos</h2>

        <section className="video-grid">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </section>
      </main>
    </>
  )
}

export default Profile
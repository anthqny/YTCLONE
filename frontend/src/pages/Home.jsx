import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import VideoCard from "../components/VideoCard"
import API_URL from "../services/api"

function Home() {
  const [videos, setVideos] = useState([])
  const [categories, setCategories] = useState([])

  const location = useLocation()
  const navigate = useNavigate()

  async function loadCategories() {
    const response = await fetch(`${API_URL}/categories/`)
    const data = await response.json()
    setCategories(data)
  }

  async function loadVideos() {
    const params = new URLSearchParams(location.search)
    const search = params.get("search")
    const category = params.get("category")

    let url = `${API_URL}/videos/`

    if (search) {
      url = `${API_URL}/videos/search?title=${encodeURIComponent(search)}`
    }

    if (category) {
      url = `${API_URL}/videos/category/${category}`
    }

    const response = await fetch(url)
    const data = await response.json()
    setVideos(data)
  }

  function filterByCategory(categoryId) {
    navigate(`/?category=${categoryId}`)
  }

  function showAll() {
    navigate("/")
  }

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadVideos()
  }, [location.search])

  return (
    <>
      <Navbar />

      <main className="layout">
        <Sidebar />

        <section className="home-content">
          <div className="category-chips">
            <button onClick={showAll}>Todo</button>

            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => filterByCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          <section className="video-grid">
            {videos.length === 0 && (
              <p className="empty-message">
                No hay videos para mostrar.
              </p>
            )}

            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
              />
            ))}
          </section>
        </section>
      </main>
    </>
  )
}

export default Home
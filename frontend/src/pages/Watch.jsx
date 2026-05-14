import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

import Navbar from "../components/Navbar"
import VideoCard from "../components/VideoCard"
import CommentSection from "../components/CommentSection"
import API_URL from "../services/api"

function Watch() {
  const { id } = useParams()

  const [video, setVideo] = useState(null)
  const [recommended, setRecommended] = useState([])

  async function loadVideo() {
    const response = await fetch(`${API_URL}/videos/${id}`)
    const data = await response.json()
    setVideo(data)

    const recResponse = await fetch(
      `${API_URL}/videos/recommendations/${data.category_id}`
    )

    const recData = await recResponse.json()
    setRecommended(recData)
  }

  useEffect(() => {
    loadVideo()
  }, [id])

  if (!video) {
    return <p>Cargando...</p>
  }

  return (
    <>
      <Navbar />

      <main className="watch-layout">
        <section className="watch-main">
          <video
            className="video-player"
            controls
            src={video.video_url}
          />

          <h1>{video.title}</h1>
          <p>{video.description}</p>

          <CommentSection videoId={id} />
        </section>

        <aside className="recommendations">
          <h2>Recomendados</h2>

          {recommended.map((item) => (
            <VideoCard
              key={item.id}
              video={item}
            />
          ))}
        </aside>
      </main>
    </>
  )
}

export default Watch
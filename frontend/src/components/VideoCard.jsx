import { Link } from "react-router-dom"
import { FaPlayCircle } from "react-icons/fa"

function VideoCard({ video }) {
  const username = video.user?.username
    ? `@${video.user.username}`
    : `Usuario ID: ${video.user_id}`

  return (
    <Link to={`/watch/${video.id}`} className="video-card">
      <div className="thumbnail-wrapper">
        <img
          src={video.thumbnail_url}
          alt={video.title}
          className="video-thumbnail"
        />

        <div className="play-overlay">
          <FaPlayCircle />
        </div>
      </div>

      <div className="video-info">
        <h3>{video.title}</h3>

        <p className="video-author">
          {username}
        </p>

        <p>{video.description}</p>
      </div>
    </Link>
  )
}

export default VideoCard
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import API_URL from "../services/api"

function CommentSection({ videoId }) {
  const user = JSON.parse(localStorage.getItem("user"))

  const [comments, setComments] = useState([])
  const [content, setContent] = useState("")

  async function loadComments() {
    const response = await fetch(`${API_URL}/comments/video/${videoId}`)
    const data = await response.json()
    setComments(data)
  }

  async function createComment(event) {
    event.preventDefault()

    if (!user) {
      alert("Debes iniciar sesión para comentar")
      return
    }

    const response = await fetch(`${API_URL}/comments/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content: content,
        user_id: user.id,
        video_id: Number(videoId)
      })
    })

    if (response.ok) {
      setContent("")
      loadComments()
    }
  }

  async function deleteComment(commentId) {
    const response = await fetch(`${API_URL}/comments/${commentId}`, {
      method: "DELETE"
    })

    if (response.ok) {
      loadComments()
    }
  }

  useEffect(() => {
    loadComments()
  }, [videoId])

  return (
    <section className="comments">
      <h2>Comentarios</h2>

      {!user && (
        <p>
          Para comentar debes <Link to="/login">iniciar sesión</Link>.
        </p>
      )}

      {user && (
        <form onSubmit={createComment} className="comment-form">
          <input
            type="text"
            placeholder="Escribe un comentario"
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />

          <button type="submit">Comentar</button>
        </form>
      )}

      <div className="comment-list">
        {comments.map((comment) => (
          <article key={comment.id} className="comment">
            <p className="comment-author">
              @{comment.user?.username || "usuario"}
            </p>

            <p>{comment.content}</p>

            {user && user.id === comment.user_id && (
              <button
                className="delete-btn"
                onClick={() => deleteComment(comment.id)}
              >
                Eliminar
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default CommentSection
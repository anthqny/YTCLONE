import { Link, useNavigate } from "react-router-dom"
import {
  FaUpload,
  FaUserCircle,
  FaSignOutAlt,
  FaSearch,
  FaHome
} from "react-icons/fa"

function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user"))

  function logout() {
    localStorage.removeItem("user")
    navigate("/")
    window.location.reload()
  }

  function handleSearch(event) {
    event.preventDefault()

    const query = event.target.search.value.trim()

    if (query) {
      navigate(`/?search=${encodeURIComponent(query)}`)
    } else {
      navigate("/")
    }
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        <span className="logo-icon">▶</span>
        Y0uTub3 
      </Link>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          name="search"
          className="search-input"
          type="text"
          placeholder="Buscar videos"
        />

        <button className="search-button" type="submit">
          <FaSearch />
        </button>
      </form>

      <nav className="nav-actions">
        <Link to="/" title="Inicio">
          <FaHome />
        </Link>

        {user && (
          <Link to="/upload" title="Subir video">
            <FaUpload />
          </Link>
        )}

        {!user && (
          <>
            <Link to="/register" title="Registro">
              <FaUserCircle />
            </Link>

            <Link to="/login" className="login-pill">
              Login
            </Link>
          </>
        )}

        {user && (
          <>
            <Link to={`/profile/${user.id}`} title="Perfil">
              {user.profile_image ? (
                <img
                  className="navbar-avatar"
                  src={user.profile_image}
                  alt={user.username}
                />
              ) : (
                <FaUserCircle />
              )}
            </Link>

            <button
              onClick={logout}
              className="icon-button"
              title="Salir"
            >
              <FaSignOutAlt />
            </button>
          </>
        )}
      </nav>
    </header>
  )
}

export default Navbar
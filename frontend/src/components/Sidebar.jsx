import { Link } from "react-router-dom"
import { FaHome, FaUpload } from "react-icons/fa"

function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/">
        <FaHome />
        <span>Inicio</span>
      </Link>

      <Link to="/upload">
        <FaUpload />
        <span>Subir</span>
      </Link>
    </aside>
  )
}

export default Sidebar
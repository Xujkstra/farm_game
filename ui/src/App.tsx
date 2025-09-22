import './App.css'
import { Outlet, Link } from 'react-router-dom';
function App() {

  return (
    <div className="min-h-screen">
      <nav className="bg-gray-800 text-white p-4">
        <Link to="/farm" className="mr-4">农场</Link>
        <Link to="/event">活动</Link>
      </nav>

      <main className="p-4">
        <Outlet /> {/* 👈 子路由在这里渲染 */}
      </main>
    </div>
  )
}

export default App

// Page layout with navigation, and which page each address shows.
import { NavLink, Route, Routes } from 'react-router'
import { GuidePage } from './pages/GuidePage'
import { RegisterPage } from './pages/RegisterPage'
import { StartPage } from './pages/StartPage'
import { VerifyPage } from './pages/VerifyPage'
import { WitnessPage } from './pages/WitnessPage'

export function App() {
  return (
    <>
      <header>
        <nav>
          <NavLink to="/">Sigill</NavLink>
          <NavLink to="/register">Register</NavLink>
          <NavLink to="/verify">Verify</NavLink>
          <NavLink to="/guide">Guide</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/witness/:sessionId" element={<WitnessPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  )
}

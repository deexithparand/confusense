import { Route, BrowserRouter as Router, Routes } from "react-router-dom"
import './App.css'
import { EntryPage } from "./pages/Entry"
import { VotePage } from "./pages/VotePage"

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<EntryPage />} />
        <Route path="/vote/:sessionId" element={<VotePage />} />
      </Routes>
    </Router>
  )
}

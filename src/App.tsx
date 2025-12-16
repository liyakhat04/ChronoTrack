import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Predictor from './pages/Predictor'
import History from './pages/History'
import About from './pages/About'


function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/predict" element={<Predictor />} />
      <Route path="/history" element={<History />} />
      <Route path="/about" element={<About />} />
  

    </Routes>
  )
}

export default App


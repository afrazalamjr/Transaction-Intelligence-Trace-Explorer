import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import TxDetails from './pages/TxDetails.jsx';
import Navbar from './components/Navbar.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tx/:hash" element={<TxDetails />} />
        </Routes>
      </main>
    </div>
  );
}

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import ScenariosPage from './pages/ScenariosPage';
import ComparePage from './pages/ComparePage';
import HowWeDecidePage from './pages/HowWeDecidePage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/scenarios" element={<ScenariosPage />} />
            <Route path="/scenarios/:id" element={<DashboardPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/how-we-decide" element={<HowWeDecidePage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

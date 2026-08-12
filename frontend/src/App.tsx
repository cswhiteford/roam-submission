import { Routes, Route } from 'react-router-dom';
import { NavBar } from '@/components/NavBar';
import { Home } from '@/pages/Home';
import { StayDetail } from '@/pages/StayDetail';
import { Checkout } from '@/pages/Checkout';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { MyTrips } from '@/pages/MyTrips';
import { NotFound } from '@/pages/NotFound';

export function App() {
  return (
    <div className="min-h-screen bg-fog">
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stays/:id" element={<StayDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

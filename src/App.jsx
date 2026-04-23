import './index.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './Pages/Dashboard';
import Aboneler from './Pages/Aboneler';
import Takvim from './Pages/Takvim';
import Login from './Pages/Login'; 
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Ana Layout, bütün panel sayfalarını kapsar */}
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="aboneler" element={<Aboneler />} />
          <Route path="takvim" element={<Takvim />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
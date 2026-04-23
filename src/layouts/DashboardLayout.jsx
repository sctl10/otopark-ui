import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarDays, LogOut, Bell, UserCircle } from 'lucide-react';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Abone Takibi', path: '/aboneler', icon: <Users size={20} /> },
    { name: 'Ödeme Takvimi', path: '/takvim', icon: <CalendarDays size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'sans-serif' }}>
      
      {/* SOL MENÜ - Sabit kalacak */}
      <aside style={{ width: '250px', backgroundColor: '#1e293b', color: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', fontSize: '20px', fontWeight: 'bold', borderBottom: '1px solid #334155' }}>
          Otopark <span style={{ color: '#3b82f6' }}>PRO</span>
        </div>
        <nav style={{ flex: 1, padding: '20px 10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {menuItems.map((item) => (
            <Link key={item.name} to={item.path} style={{ 
                display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', 
                textDecoration: 'none', borderRadius: '8px',
                color: location.pathname === item.path ? 'white' : '#94a3b8',
                backgroundColor: location.pathname === item.path ? '#3b82f6' : 'transparent',
                transition: 'all 0.3s'
            }}>
              {item.icon} {item.name}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '20px', borderTop: '1px solid #334155' }}>
          <button onClick={handleLogout} style={{ color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
            <LogOut size={20} /> Çıkış Yap
          </button>
        </div>
      </aside>

      {/* SAĞ İÇERİK ALANI */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: '70px', backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px' }}>
          <UserCircle size={30} style={{ color: '#1e293b' }} />
        </header>

        {/* BURASI KRİTİK: Outlet sayesinde Dashboard buraya gelir */}
        <div style={{ padding: '30px' }}>
          <Outlet /> 
        </div>
      </main>
    </div>
  );
}
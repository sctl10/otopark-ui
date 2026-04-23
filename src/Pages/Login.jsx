import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css'; // Premium CSS dosyamızı bağladık

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Yüklenme efekti için
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Hataları sıfırla ve yükleniyor moduna geç
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('https://localhost:7080/api/Login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        // Anahtarı güvenle cebimize (localStorage) koyduk
        localStorage.setItem('token', data.token); 
        
        // 1 saniye bekletip (animasyon görünsün diye) anasayfaya atıyoruz
        setTimeout(() => {
          navigate('/');
        }, 500);
      } else {
        // Backend 401 Unauthorized dönerse
        setError("Kullanıcı adı veya şifre hatalı!");
        setIsLoading(false);
      }
    } catch (err) {
      // Sunucu kapalıysa veya bağlantı koptuysa
      setError("Sunucuya bağlanılamadı. Lütfen API'yi kontrol edin.");
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Otopark Yönetimi</h2>
        
        {/* Hata varsa sallanarak ekrana gelir */}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input 
              type="text" 
              placeholder="Kullanıcı Adı" 
              value={username}
              onChange={(e) => setUsername(e.target.value)} 
              required
            />
          </div>
          
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Şifre" 
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
              required
            />
          </div>

          <button 
            type="submit" 
            className="login-button" 
            disabled={isLoading} // Yüklenirken butonu kilitle
          >
            {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  );
}
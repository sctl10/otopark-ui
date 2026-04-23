import { useState, useEffect } from 'react';

export default function Takvim() {
  const [aboneler, setAboneler] = useState([]);
  const [arama, setArama] = useState('');
  const [sayfa, setSayfa] = useState(1);
  const aracBasina = 10;
  
  // MODAL (ONAY EKRANI) STATE'LERİ
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [islemDetayi, setIslemDetayi] = useState(null);

  const guncelYil = new Date().getFullYear();
  const aylar = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

  useEffect(() => { fetchAboneler(); }, []);

  const fetchAboneler = async () => {
    try {
      const res = await fetch('https://localhost:7080/api/Abone', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) setAboneler(await res.json());
    } catch (err) { console.error("Veriler alınamadı:", err); }
  };

  // 1. ADIM: Kutuya tıklanınca direkt istek atma, önce Modal'ı aç!
  const onaylaVeAc = (abone, ayIndex, ayIsmi, mevcutDurum) => {
    const plaka = abone.plaka || (abone.araclar && abone.araclar[0]?.plaka) || "Bilinmeyen Plaka";
    setIslemDetayi({
      aboneId: abone.id,
      plaka: plaka,
      adSoyad: abone.adSoyad,
      ayIndex: ayIndex,
      ayIsmi: ayIsmi,
      mevcutDurum: mevcutDurum
    });
    setIsModalOpen(true);
  };

  // 2. ADIM: Modal'da "Evet"e basılınca asıl isteği at!
  const kesinlestir = async () => {
    try {
      const res = await fetch('https://localhost:7080/api/Abone/odeme-guncelle', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          aboneId: islemDetayi.aboneId, 
          ay: islemDetayi.ayIndex + 1, 
          yil: guncelYil, 
          odendiMi: !islemDetayi.mevcutDurum // Durumu tersine çevir
        })
      });

      if (res.ok) {
        setIsModalOpen(false); // Modalı kapat
        fetchAboneler(); // Listeyi yenile (renkler değişsin)
      } else {
        alert("Ödeme güncellenemedi!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtrelenmis = aboneler.filter(a => 
    (a.plaka || (a.araclar && a.araclar[0]?.plaka) || "").toLowerCase().includes(arama.toLowerCase())
  );
  
  const toplamSayfa = Math.ceil(filtrelenmis.length / aracBasina);
  const gorunenler = filtrelenmis.slice((sayfa - 1) * aracBasina, sayfa * aracBasina);

  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#1e293b' }}>Ödeme Takvimi ({guncelYil})</h2>
      </div>
      
      <input 
        placeholder="🔍 Plaka ile araç ara..." 
        onChange={(e) => setArama(e.target.value)}
        style={searchInputStyle}
      />

      <div style={gridStyle}>
        {gorunenler.map((abone) => (
          <div key={abone.id} style={cardStyle} onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.01)'} onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
            <div style={cardHeader}>
              {abone.plaka || (abone.araclar && abone.araclar[0]?.plaka) || "Bilinmiyor"}
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'normal', display: 'block', marginTop: '4px' }}>
                {abone.adSoyad}
              </span>
            </div>
            
            <div style={odemeGrid}>
              {aylar.map((ayIsmi, index) => {
                const aidatKaydi = abone.aidatlar?.find(a => a.ay === index + 1 && a.yil === guncelYil);
                const odendiMi = aidatKaydi?.odendiMi || false;

                return (
                  <div 
                    key={index} 
                    style={{...ayKutuStyle, backgroundColor: odendiMi ? '#dcfce7' : '#fee2e2'}}
                    // TIKLAYINCA MODAL AÇILIR
                    onClick={() => onaylaVeAc(abone, index, ayIsmi, odendiMi)}
                  >
                    <span style={{ fontSize: '11px', color: odendiMi ? '#166534' : '#991b1b', fontWeight: 'bold' }}>{ayIsmi}</span>
                    <div style={statusStyle}>{odendiMi ? '✅' : '❌'}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={paginationStyle}>
        <button onClick={() => setSayfa(s => Math.max(1, s - 1))} style={pageBtn}>Önceki</button>
        <span style={{ color: '#475569', fontWeight: 'bold' }}> Sayfa {sayfa} / {toplamSayfa || 1} </span>
        <button onClick={() => setSayfa(s => Math.min(toplamSayfa, s + 1))} style={pageBtn}>Sonraki</button>
      </div>

      {/* --- ÖZEL ONAY MODALI (PREMIUM ALERT) --- */}
      {isModalOpen && islemDetayi && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>⚠️</div>
            <h3 style={{ color: '#1e293b', marginBottom: '15px' }}>İşlem Onayı</h3>
            
            <p style={{ color: '#475569', lineHeight: '1.6', marginBottom: '25px', fontSize: '16px' }}>
              <strong style={{ color: '#0f172a' }}>{islemDetayi.plaka}</strong> plakalı aracın <br/>
              <strong style={{ color: '#0f172a' }}>{islemDetayi.ayIsmi} {guncelYil}</strong> ödemesini <br/>
              <span style={{ 
                color: islemDetayi.mevcutDurum ? '#ef4444' : '#10b981', 
                fontWeight: 'bold', 
                backgroundColor: islemDetayi.mevcutDurum ? '#fee2e2' : '#dcfce7',
                padding: '4px 8px', borderRadius: '6px'
              }}>
                {islemDetayi.mevcutDurum ? "İPTAL ETMEK (❌)" : "ÖDENDİ YAPMAK (✅)"}
              </span> istiyor musunuz?
            </p>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
              <button onClick={() => setIsModalOpen(false)} style={modalCancelBtn}>Vazgeç</button>
              <button 
                onClick={kesinlestir} 
                style={{...modalConfirmBtn, backgroundColor: islemDetayi.mevcutDurum ? '#ef4444' : '#10b981'}}
              >
                Evet, Onaylıyorum
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// PREMIUM STİLLER (Alt Alta Liste Görünümü İçin Güncellendi)
const containerStyle = { padding: '30px', background: 'rgba(255,255,255,0.7)', borderRadius: '24px', backdropFilter: 'blur(15px)', border: '1px solid rgba(255,255,255,0.3)' };
const searchInputStyle = { width: '100%', padding: '15px', borderRadius: '15px', border: 'none', marginBottom: '25px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', outline: 'none' };

// Izgarayı iptal edip dikey (column) Flexbox'a çevirdik
const gridStyle = { display: 'flex', flexDirection: 'column', gap: '15px' };

// Kartları satır (row) görünümüne getirdik
const cardStyle = { 
  backgroundColor: '#fff', 
  padding: '15px 25px', 
  borderRadius: '16px', 
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', 
  transition: 'all 0.3s ease', 
  cursor: 'pointer', 
  border: '1px solid #f1f5f9',
  display: 'flex', 
  justifyContent: 'space-between', 
  alignItems: 'center' 
};

// Başlık kısmının altındaki çizgiyi kaldırdık
const cardHeader = { fontSize: '18px', fontWeight: 'bold', color: '#3b82f6', minWidth: '150px' };

// Ayları tek sıra yan yana diziyoruz
const odemeGrid = { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end', flex: 1 };
const ayKutuStyle = { padding: '8px 14px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.2s', ':hover': { filter: 'brightness(0.9)' }, minWidth: '50px' };
const statusStyle = { fontSize: '16px', marginTop: '4px' };

const paginationStyle = { marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'center', alignItems: 'center' };
const pageBtn = { padding: '10px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#3b82f6', color: 'white', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)' };

// MODAL (ONAY EKRANI) STİLLERİ
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle = { backgroundColor: 'white', padding: '40px', borderRadius: '24px', textAlign: 'center', maxWidth: '450px', width: '90%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', animation: 'popIn 0.3s ease-out' };
const modalCancelBtn = { padding: '12px 24px', borderRadius: '12px', border: 'none', backgroundColor: '#f1f5f9', color: '#475569', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' };
const modalConfirmBtn = { padding: '12px 24px', borderRadius: '12px', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
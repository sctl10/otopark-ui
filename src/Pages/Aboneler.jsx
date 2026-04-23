import { useState, useEffect } from 'react';

export default function Aboneler() {
  const [aboneler, setAboneler] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // FORM VE DÜZENLEME STATE'LERİ
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [duzenlenenAboneId, setDuzenlenenAboneId] = useState(null);
  const [formData, setFormData] = useState({ adSoyad: '', telefonNo: '', plaka: '' });

  // ARAMA VE SAYFALAMA STATE'LERİ
  const [arama, setArama] = useState('');
  const [sayfa, setSayfa] = useState(1);
  const aboneBasina = 10;

  useEffect(() => { fetchAboneler(); }, []);

  const fetchAboneler = async () => {
    try {
      const res = await fetch('https://localhost:7080/api/Abone', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) setAboneler(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // EKLEME VE GÜNCELLEME İŞLEMİNİ YAPAN ORTAK FONKSİYON
  const handleKaydet = async (e) => {
    e.preventDefault();
    
    // Eğer duzenlenenAboneId doluysa PUT (Güncelle), boşsa POST (Ekle) atacağız.
    const isUpdate = duzenlenenAboneId !== null;
    const url = isUpdate 
      ? `https://localhost:7080/api/Abone/${duzenlenenAboneId}` 
      : 'https://localhost:7080/api/Abone';
      
    const method = isUpdate ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method: method,
      headers: { 
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      formuKapat();
      fetchAboneler();
      if (!isUpdate) setSayfa(1); // Yeni eklenince 1. sayfaya at
    } else {
      alert("İşlem başarısız oldu!");
    }
  };

  // DÜZENLE BUTONUNA TIKLANINCA ÇALIŞIR
  const handleDuzenle = (abone) => {
    setDuzenlenenAboneId(abone.id);
    const plaka = abone.plaka || (abone.araclar && abone.araclar[0]?.plaka) || '';
    setFormData({ adSoyad: abone.adSoyad, telefonNo: abone.telefonNo, plaka: plaka });
    setIsFormOpen(true);
  };

  const silAbone = async (id) => {
    if (!window.confirm("Bu aboneyi silmek istediğinize emin misiniz?")) return;

    const res = await fetch(`https://localhost:7080/api/Abone/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    if (res.ok) fetchAboneler();
    else alert("Silme işlemi başarısız!");
  };

  const formuKapat = () => {
    setIsFormOpen(false);
    setDuzenlenenAboneId(null);
    setFormData({ adSoyad: '', telefonNo: '', plaka: '' });
  };

  // ARAMA VE SAYFALAMA HESAPLAMALARI
  const filtrelenmisAboneler = aboneler.filter(a => {
    const aramaMetni = arama.toLowerCase();
    const plaka = (a.plaka || (a.araclar && a.araclar[0]?.plaka) || "").toLowerCase();
    return a.adSoyad.toLowerCase().includes(aramaMetni) || 
           plaka.includes(aramaMetni) || 
           (a.telefonNo && a.telefonNo.includes(aramaMetni));
  });

  const toplamSayfa = Math.ceil(filtrelenmisAboneler.length / aboneBasina);
  const gorunenAboneler = filtrelenmisAboneler.slice((sayfa - 1) * aboneBasina, sayfa * aboneBasina);

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={{ color: '#1e293b' }}>Abone Listesi</h2>
        <button onClick={isFormOpen ? formuKapat : () => setIsFormOpen(true)} style={btnStyle}>
          {isFormOpen ? 'İptal Et' : '+ Yeni Abone Ekle'}
        </button>
      </div>

      {/* ARAMA KUTUSU */}
      {!isFormOpen && (
        <input 
          placeholder="🔍 İsim, plaka veya telefon ile ara..." 
          value={arama}
          onChange={(e) => { setArama(e.target.value); setSayfa(1); }}
          style={searchInputStyle}
        />
      )}

      {/* EKLE / DÜZENLE FORMU */}
      {isFormOpen && (
        <div style={formWrapperStyle}>
          <h3 style={{ marginBottom: '15px', color: '#334155' }}>
            {duzenlenenAboneId ? 'Abone Bilgilerini Güncelle' : 'Yeni Abone Kaydı'}
          </h3>
          <form onSubmit={handleKaydet} style={formStyle}>
            <input placeholder="Ad Soyad" value={formData.adSoyad} onChange={e => setFormData({...formData, adSoyad: e.target.value})} style={inputStyle} required />
            <input placeholder="Telefon No" value={formData.telefonNo} onChange={e => setFormData({...formData, telefonNo: e.target.value})} style={inputStyle} required />
            <input placeholder="Plaka" value={formData.plaka} onChange={e => setFormData({...formData, plaka: e.target.value})} style={inputStyle} required />
            <button type="submit" style={saveBtnStyle}>
              {duzenlenenAboneId ? 'Güncelle' : 'Kaydet'}
            </button>
          </form>
        </div>
      )}

      {loading ? <p style={{color: '#64748b'}}>Veriler yükleniyor...</p> : (
        <>
          <table style={tableStyle}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#64748b', borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '20px' }}>Ad Soyad</th>
                <th style={{ padding: '20px' }}>Plaka</th>
                <th style={{ padding: '20px' }}>Telefon</th>
                <th style={{ padding: '20px', textAlign: 'center' }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {gorunenAboneler.map((abone) => (
                <tr key={abone.id} style={rowStyle} onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.01)'} onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                  <td style={{ padding: '20px', fontWeight: '800', color: '#0f172a', fontSize: '16px' }}>{abone.adSoyad}</td>
                  <td style={{ padding: '20px', fontWeight: 'bold', color: '#3b82f6', fontSize: '15px' }}>
                    {abone.plaka || (abone.araclar && abone.araclar[0]?.plaka) || "Belirtilmemiş"}
                  </td>
                  <td style={{ padding: '20px', color: '#475569', fontWeight: '500' }}>{abone.telefonNo}</td>
                  <td style={{ padding: '20px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    <button onClick={() => handleDuzenle(abone)} style={editBtnStyle}>Düzenle</button>
                    <button onClick={() => silAbone(abone.id)} style={deleteBtnStyle}>Sil</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* SAYFALAMA KONTROLLERİ */}
          {filtrelenmisAboneler.length > 0 && (
            <div style={paginationStyle}>
              <button onClick={() => setSayfa(s => Math.max(1, s - 1))} style={pageBtn}>Önceki</button>
              <span style={{ color: '#475569', fontWeight: 'bold' }}> Sayfa {sayfa} / {toplamSayfa || 1} </span>
              <button onClick={() => setSayfa(s => Math.min(toplamSayfa, s + 1))} style={pageBtn}>Sonraki</button>
            </div>
          )}
          {filtrelenmisAboneler.length === 0 && !isFormOpen && (
            <p style={{textAlign: 'center', color: '#94a3b8', marginTop: '30px', fontSize: '16px'}}>Kayıt bulunamadı.</p>
          )}
        </>
      )}
    </div>
  );
}

// PREMIUM STİLLER
const containerStyle = { backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(15px)', padding: '30px', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', border: '1px solid rgba(255, 255, 255, 0.5)' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const searchInputStyle = { width: '100%', padding: '15px', borderRadius: '15px', border: 'none', marginBottom: '25px', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)', backgroundColor: '#f8fafc', outline: 'none', fontSize: '15px' };
const formWrapperStyle = { backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px', marginBottom: '30px', border: '1px solid #e2e8f0' };
const formStyle = { display: 'flex', gap: '15px' };
const inputStyle = { padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', flex: 1, outline: 'none' };
const btnStyle = { backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' };
const saveBtnStyle = { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', minWidth: '120px' };
const tableStyle = { width: '100%', borderCollapse: 'separate', borderSpacing: '0 15px' };
const rowStyle = { backgroundColor: 'white', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const editBtnStyle = { backgroundColor: '#fef3c7', color: '#d97706', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' };
const deleteBtnStyle = { backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' };
const paginationStyle = { marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'center', alignItems: 'center' };
const pageBtn = { padding: '10px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#3b82f6', color: 'white', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)', transition: 'all 0.2s' };
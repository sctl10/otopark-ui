import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

export default function Dashboard() {
  const [aboneler, setAboneler] = useState([]);
  const [istatistikler, setIstatistikler] = useState({
    toplamAbone: 0,
    toplamArac: 0,
    aylikGelir: 0,
    bekleyenTahsilat: 0
  });
  const [grafikVerisi, setGrafikVerisi] = useState([]);
  const [gecikenler, setGecikenler] = useState([]);
  const [loading, setLoading] = useState(true);

  const guncelAy = new Date().getMonth() + 1;
  const guncelYil = new Date().getFullYear();
  const aylarKisa = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const tamAylar = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  useEffect(() => { fetchVeriler(); }, []);

  const fetchVeriler = async () => {
    try {
      const res = await fetch('https://localhost:7080/api/Abone', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setAboneler(data);
        hesaplaIstatistikler(data);
      }
    } catch (err) {
      console.error("Hata:", err);
    } finally {
      setLoading(false);
    }
  };

  const hesaplaIstatistikler = (data) => {
    const varsayilanUcret = 500;
    let gelir = 0, bekleyen = 0, aracSayisi = 0;
    let borclular = [];

    data.forEach(abone => {
      aracSayisi += abone.araclar ? abone.araclar.length : 0;
      const buAykiAidat = abone.aidatlar?.find(a => a.ay === guncelAy && a.yil === guncelYil);
      
      if (buAykiAidat?.odendiMi) {
        gelir += buAykiAidat.tutar || varsayilanUcret;
      } else {
        bekleyen += varsayilanUcret;
        borclular.push(abone);
      }
    });

    setIstatistikler({ toplamAbone: data.length, toplamArac: aracSayisi, aylikGelir: gelir, bekleyenTahsilat: bekleyen });
    setGecikenler(borclular.slice(0, 5));

    const gVerisi = aylarKisa.map((ayIsmi, index) => {
      const ayNo = index + 1;
      let ayGelir = 0, ayBekleyen = 0;

      data.forEach(abone => {
        const aidat = abone.aidatlar?.find(a => a.ay === ayNo && a.yil === guncelYil);
        if (aidat?.odendiMi) ayGelir += aidat.tutar || varsayilanUcret;
        else if (ayNo <= guncelAy) ayBekleyen += varsayilanUcret;
      });

      return { name: ayIsmi, Tahsilat: ayGelir, Bekleyen: ayBekleyen };
    });
    setGrafikVerisi(gVerisi);
  };

  const sendWhatsAppNotification = (telefon, plaka) => {
    let temizTelefon = telefon.replace(/\D/g, '');
    if (!temizTelefon.startsWith('90')) {
      temizTelefon = '90' + (temizTelefon.startsWith('0') ? temizTelefon.substring(1) : temizTelefon);
    }
    const sonOdeme = `05 ${tamAylar[guncelAy - 1]} ${guncelYil}`;
    const mesaj = `Merhaba, otopark sistemimizde kayıtlı *${plaka}* plakalı aracınızın *${sonOdeme}* son ödemeli aidatı gecikmiş görünmektedir. Lütfen en kısa sürede ödemenizi gerçekleştiriniz. İyi günler dileriz.`;
    const url = `https://wa.me/${temizTelefon}?text=${encodeURIComponent(mesaj)}`;
    window.open(url, '_blank');
  };

  if (loading) return <div style={{padding: '40px', color: '#64748b'}}>Yükleniyor...</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h2 style={{ color: '#1e293b', fontSize: '26px', fontWeight: '800' }}>Otopark Kontrol Paneli</h2>
          <p style={{ color: '#64748b' }}>Sistem genel durumu ve finansal özet.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={secondaryBtnStyle} onClick={() => window.location.href='/takvim'}>📅 Ödemeleri Kontrol Et</button>
          <button style={primaryBtnStyle} onClick={() => window.location.href='/aboneler'}>➕ Yeni Abone</button>
        </div>
      </div>

      <div style={gridStyle}>
        <StatCard title="Toplam Abone" value={istatistikler.toplamAbone} icon="👥" color="#3b82f6" sub="Aktif Müşteriler" />
        <StatCard title="Toplam Araç" value={istatistikler.toplamArac} icon="🚗" color="#8b5cf6" sub="Kayıtlı Plakalar" />
        <StatCard title="Aylık Gelir" value={`${istatistikler.aylikGelir} ₺`} icon="₺" color="#10b981" sub="Tahsil Edilen" />
        <StatCard title="Bekleyen" value={`${istatistikler.bekleyenTahsilat} ₺`} icon="⏳" color="#ef4444" sub="Geciken Ödemeler" />
      </div>

      <div style={chartSectionStyle}>
        <h3 style={sectionTitleStyle}>Yıllık Tahsilat Performansı</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={grafikVerisi}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px rgba(0,0,0,0.1)'}} />
              <Bar dataKey="Tahsilat" fill="#10b981" radius={[6, 6, 0, 0]} barSize={30} />
              <Bar dataKey="Bekleyen" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={bottomGridStyle}>
        
        {/* --- SON EKLENENLER TABLOSU --- */}
        <div style={tableCardStyle}>
          <h3 style={sectionTitleStyle}>Son Eklenen Aboneler</h3>
          <table style={miniTableStyle}>
            <thead>
              <tr style={{borderBottom: '1px solid #f1f5f9'}}>
                <th style={{paddingBottom: '10px', textAlign: 'left'}}>Plaka</th>
                {/* İsim ve Tarih ortalandı */}
                <th style={{paddingBottom: '10px', textAlign: 'center'}}>İsim</th>
                <th style={{paddingBottom: '10px', textAlign: 'center'}}>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {aboneler.slice(-5).reverse().map(a => (
                <tr key={a.id} style={{borderBottom: '1px solid #f8fafc'}}>
                  <td style={{fontWeight: 'bold', color: '#3b82f6', paddingTop: '10px', textAlign: 'left'}}>{a.plaka || (a.araclar && a.araclar[0]?.plaka)}</td>
                  <td style={{paddingTop: '10px', textAlign: 'center'}}>{a.adSoyad}</td>
                  <td style={{color: '#94a3b8', fontSize: '12px', paddingTop: '10px', textAlign: 'center'}}>{new Date(a.kayitTarihi).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* --- GECİKEN ÖDEMELER TABLOSU --- */}
        <div style={tableCardStyle}>
          <h3 style={{...sectionTitleStyle, color: '#ef4444'}}>⚠️ Ödemesi Gecikenler</h3>
          <table style={miniTableStyle}>
            <thead>
              <tr style={{borderBottom: '1px solid #f1f5f9'}}>
                <th style={{paddingBottom: '10px', textAlign: 'left'}}>Plaka</th>
                {/* Diğer tüm sütunlar ortalandı */}
                <th style={{paddingBottom: '10px', textAlign: 'center'}}>Telefon</th>
                <th style={{paddingBottom: '10px', textAlign: 'center'}}>Son Ödeme</th>
                <th style={{paddingBottom: '10px', textAlign: 'center'}}>Aksiyon</th>
              </tr>
            </thead>
            <tbody>
              {gecikenler.map(a => {
                const aracPlaka = a.plaka || (a.araclar && a.araclar[0]?.plaka);
                return (
                  <tr key={a.id} style={{borderBottom: '1px solid #f8fafc'}}>
                    <td style={{fontWeight: 'bold', paddingTop: '12px', textAlign: 'left'}}>{aracPlaka}</td>
                    <td style={{paddingTop: '12px', textAlign: 'center'}}>{a.telefonNo}</td>
                    <td style={{paddingTop: '12px', color: '#ef4444', fontWeight: '600', textAlign: 'center'}}>
                      05 {tamAylar[guncelAy - 1]}
                    </td>
                    <td style={{paddingTop: '12px', textAlign: 'center'}}>
                      <button style={whatsappBtnStyle} onClick={() => sendWhatsAppNotification(a.telefonNo, aracPlaka)}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        Bildirim Gönder
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ title, value, icon, color, sub }) => (
  <div style={{ ...cardStyle, borderTop: `4px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ color: '#64748b', fontSize: '14px', fontWeight: '600' }}>{title}</span>
      <span style={{ fontSize: '20px' }}>{icon}</span>
    </div>
    <div style={{ fontSize: '28px', fontWeight: '800', margin: '10px 0', color: '#0f172a' }}>{value}</div>
    <div style={{ color: '#94a3b8', fontSize: '12px' }}>{sub}</div>
  </div>
);

const containerStyle = { padding: '20px', minHeight: '100vh' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' };
const cardStyle = { backgroundColor: '#fff', padding: '20px', borderRadius: '18px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const chartSectionStyle = { backgroundColor: '#fff', padding: '25px', borderRadius: '20px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '30px' };
const bottomGridStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' };
const tableCardStyle = { backgroundColor: '#fff', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const sectionTitleStyle = { fontSize: '16px', fontWeight: '700', marginBottom: '20px', color: '#334155' };
const miniTableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '14px' };
const primaryBtnStyle = { backgroundColor: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' };
const secondaryBtnStyle = { backgroundColor: '#f1f5f9', color: '#475569', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' };

const whatsappBtnStyle = { 
  backgroundColor: '#25D366', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px', transition: 'transform 0.2s', boxShadow: '0 4px 6px rgba(37, 211, 102, 0.2)', margin: '0 auto' 
};
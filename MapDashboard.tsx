import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface BencanaData {
  statusGunung: 'NORMAL' | 'WASPADA' | 'SIAGA' | 'AWAS';
  curahHujan: number;
  kecepatanAngin: number;
  arahAngin: string;
  kualitasUdara: number;
  gempaTremor: number;
  lastSync: string;
}

const MapDashboard: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [showEmergencyAlert, setShowEmergencyAlert] = useState<boolean>(false);
  const [isEvacuating, setIsEvacuating] = useState<boolean>(false);
  const [isAlertMinimized, setIsAlertMinimized] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isSheetExpanded, setIsSheetExpanded] = useState<boolean>(false);

  const [weatherData, setWeatherData] = useState<BencanaData>({
    statusGunung: 'AWAS',
    curahHujan: 67,
    kecepatanAngin: 67,
    arahAngin: 'Barat Daya',
    kualitasUdara: 167,
    gempaTremor: 67,
    lastSync: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  });

  const userPosition: [number, number] = [-7.6047, 110.4404];
  const safeZonePosition: [number, number] = [-7.6847, 110.4204];
  const routeCoordinates: [number, number][] = [
    [-7.6047, 110.4404],
    [-7.6080, 110.4390],
    [-7.6120, 110.4375],
    [-7.6180, 110.4360],
    [-7.6250, 110.4355],
    [-7.6320, 110.4330],
    [-7.6400, 110.4310],
    [-7.6500, 110.4290],
    [-7.6600, 110.4270],
    [-7.6700, 110.4240],
    [-7.6800, 110.4215],
    [-7.6847, 110.4204]
  ];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOffline(true);
      setShowEmergencyAlert(true);
      setIsAlertMinimized(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleStartEvacuation = () => {
    setShowEmergencyAlert(false);
    setIsEvacuating(true);
    setIsAlertMinimized(true);
  };

  const handleMinimizeAlert = () => {
    setShowEmergencyAlert(false);
    setIsAlertMinimized(true);
  };

  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatStep, setChatStep] = useState<number>(0);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'bot'; text: string }>>([
    { role: 'bot', text: 'Sistem Offline Aktif. Saya NIRBAYA AI. Status Merapi saat ini AWAS. Ketik keluhan atau kondisi Anda saat ini untuk panduan keselamatan cepat.' }
  ]);

  const demoScenarioQuestions = [
    "Aku terjebak kabut abu tebal, susah lihat dan bernapas, Apa yang harus kulakukan?",
    "Oke sudah menunduk dan pakai baju basah. Tapi mataku perih dan panik, kemana aku harus pergi?!",
    "Kakiku lemas, posko masih jauh nggak? Ada tim SAR?"
  ];

  const demoScenarioResponses = [
    "⚠️ TAHAP DARURAT: Jangan panik! Jika jarak pandang nol karena abu, segera ikuti langkah ini:\n1) Tutup hidung & mulut dengan baju basah.\n2) Pakai kacamata jika ada, JANGAN kucek mata Anda.\n3) Berjalan menunduk karena udara bersih ada di dekat tanah.\n\nApakah Anda sudah bisa melihat rute biru di peta utama?",
    "📍 NAVIGASI AKTIF: Bagus. JANGAN berlari buta. Aplikasi ini menggunakan sensor kompas HP Anda. Ikuti garis biru perlahan ke arah Selatan, menjauhi lembah sungai Boyong untuk menghindari lahar dingin.",
    "🛡️ PROTOKOL SAR: Tetap di jalur biru. Berdasarkan panduan mitigasi lokal, tim SAR selalu memulai penyisiran dari arah Posko Utama Balai Desa. Teruslah berjalan menuju titik hijau, hemat napas Anda."
  ];

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const forcedUserMessage = demoScenarioQuestions[chatStep] || "Terima kasih, saya akan ikuti instruksinya.";
    setChatMessages(prev => [...prev, { role: 'user', text: forcedUserMessage }]);
    setChatInput('');
    setTimeout(() => {
      const nextResponse = demoScenarioResponses[chatStep] || "Tetap tenang dan terus ikuti rute evakuasi. Saya memantau pergerakan Anda secara luring.";
      setChatMessages(prev => [...prev, { role: 'bot', text: nextResponse }]);
      if (chatStep < demoScenarioResponses.length) {
        setChatStep(prev => prev + 1);
      }
    }, 1000);
  };

  // ─── PANEL DATA LINGKUNGAN (konten yang sama, dipakai ulang) ───
  const PanelOverview = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', backgroundColor: '#fee2e2', borderRadius: '8px', border: '1px solid #f87171' }}>
        <span style={{ fontSize: '14px', fontWeight: 600, color: '#991b1b' }}>🌋 Status Merapi</span>
        <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'white', backgroundColor: '#dc2626', padding: '4px 10px', borderRadius: '6px' }}>{weatherData.statusGunung}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div style={{ backgroundColor: '#f3f4f6', padding: '10px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#4b5563', marginBottom: '4px' }}>Seismik / Tremor</span>
          <strong style={{ fontSize: '16px', color: '#111827' }}>{weatherData.gempaTremor} <span style={{ fontSize: '11px', fontWeight: 'normal' }}>kali/hari</span></strong>
        </div>
        <div style={{ backgroundColor: '#f3f4f6', padding: '10px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#4b5563', marginBottom: '4px' }}>Kualitas Udara</span>
          <strong style={{ fontSize: '16px', color: '#b91c1c' }}>AQI {weatherData.kualitasUdara}</strong>
        </div>
        <div style={{ backgroundColor: '#eff6ff', padding: '10px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#3b82f6', marginBottom: '4px' }}>Curah Hujan</span>
          <strong style={{ fontSize: '16px', color: '#1d4ed8' }}>{weatherData.curahHujan} <span style={{ fontSize: '11px', fontWeight: 'normal' }}>mm/j</span></strong>
        </div>
        <div style={{ backgroundColor: '#f3f4f6', padding: '10px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#4b5563', marginBottom: '4px' }}>Arah Angin</span>
          <strong style={{ fontSize: '16px', color: '#111827' }}>{weatherData.arahAngin}</strong>
        </div>
      </div>
      <p style={{ fontSize: '11px', color: isOffline ? '#ef4444' : '#9ca3af', textAlign: 'center', margin: '4px 0 0 0', fontWeight: 500 }}>
        Update: {weatherData.lastSync} {isOffline && '(Data Cache Lokal)'}
      </p>
    </div>
  );

  // ─── PANEL RUTE EVAKUASI (konten yang sama, dipakai ulang) ───
  const PanelRute = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div style={{ backgroundColor: '#f3f4f6', padding: '12px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#4b5563', marginBottom: '5px' }}>Jarak Tersisa</span>
          <strong style={{ fontSize: '22px', color: '#111827', fontWeight: 600 }}>6.7 <span style={{ fontSize: '12px', fontWeight: 'normal' }}>km</span></strong>
        </div>
        <div style={{ backgroundColor: '#f3f4f6', padding: '12px', borderRadius: '8px' }}>
          <span style={{ display: 'block', fontSize: '12px', color: '#4b5563', marginBottom: '5px' }}>Estimasi Tiba</span>
          <strong style={{ fontSize: '22px', color: '#111827', fontWeight: 600 }}>20 <span style={{ fontSize: '12px', fontWeight: 'normal' }}>menit</span></strong>
        </div>
      </div>
      <div style={{ backgroundColor: '#f0fdf4', borderRadius: '8px', padding: '10px 12px', border: '1px solid #bbf7d0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#166534', marginBottom: '4px' }}>
          <span>Titik awal</span>
          <span style={{ fontWeight: 'bold' }}>Tangkisan</span>
        </div>
        <div style={{ backgroundColor: '#dcfce7', borderRadius: '4px', height: '6px', overflow: 'hidden', margin: '6px 0' }}>
          <div style={{ width: '15%', height: '100%', backgroundColor: '#16a34a', borderRadius: '4px' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#166534' }}>
          <span>Sudah ditempuh: <strong>0.5 km</strong></span>
          <span>Posko Balai Desa</span>
        </div>
      </div>
      <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0', display: 'flex', justifyContent: 'space-between' }}>
        <span>Kecepatan jalan kaki 20 km/j</span>
        <span>via Jl. Kaliurang Selatan</span>
      </p>
    </div>
  );

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

      {/* LAYER PETA */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
        <MapContainer center={isEvacuating ? [-7.6400, 110.4300] : userPosition} zoom={isEvacuating ? 12 : 13} zoomControl={false} style={{ width: '100%', height: '100%' }}>
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={userPosition}><Popup><b>Posisi Anda</b><br /><span style={{ color: 'red' }}>Zona Bahaya</span></Popup></Marker>
          {isEvacuating && (
            <>
              <Polyline positions={routeCoordinates} color="#3b82f6" weight={6} dashArray="10, 10" />
              <Marker position={safeZonePosition}>
                <Tooltip direction="top" offset={[0, -20]} opacity={1} permanent={false}>
                  <div style={{ textAlign: 'center', padding: '4px' }}>
                    <b style={{ fontSize: '14px' }}>Posko Evakuasi Utama</b><br />
                    Gedung Balai Desa.
                  </div>
                </Tooltip>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>

      {/* ═══════════════════════════════════════════════
          DESKTOP LAYOUT (≥768px) — panel kiri seperti semula
      ════════════════════════════════════════════════ */}
      {!isMobile && (
        <>
          <div style={{ position: 'absolute', top: '24px', left: '24px', zIndex: 10, width: '340px', backgroundColor: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>Overview</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#6b7280' }}>{isOffline ? 'OFFLINE' : 'LIVE SYNC'}</span>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: isOffline ? '#ef4444' : '#22c55e' }}></div>
              </div>
            </div>
            <PanelOverview />
          </div>

          {isEvacuating && (
            <div style={{ position: 'absolute', top: '390px', left: '24px', zIndex: 10, width: '340px', backgroundColor: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', marginBottom: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>Rute Evakuasi</h2>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#991b1b', backgroundColor: '#fee2e2', padding: '3px 9px', borderRadius: '6px' }}>AKTIF</span>
              </div>
              <PanelRute />
            </div>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════════
          MOBILE LAYOUT (<768px) — bottom sheet
      ════════════════════════════════════════════════ */}
      {isMobile && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -4px 24px rgba(0,0,0,0.15)',
          transition: 'max-height 0.35s ease',
          maxHeight: isSheetExpanded ? '75vh' : (isEvacuating ? '230px' : '200px'),
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Handle + header — selalu terlihat, bisa diklik untuk expand */}
          <div
            onClick={() => setIsSheetExpanded(p => !p)}
            style={{ padding: '12px 20px 10px', cursor: 'pointer', flexShrink: 0 }}
          >
            {/* Drag handle */}
            <div style={{ width: '40px', height: '4px', backgroundColor: '#d1d5db', borderRadius: '2px', margin: '0 auto 12px' }}></div>

            {/* Baris atas: judul + badge status */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                  {isEvacuating ? 'Rute Evakuasi' : 'Overview'}
                </h2>
                {isEvacuating && (
                  <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#991b1b', backgroundColor: '#fee2e2', padding: '2px 8px', borderRadius: '6px' }}>AKTIF</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#6b7280' }}>{isOffline ? 'OFFLINE' : 'LIVE SYNC'}</span>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: isOffline ? '#ef4444' : '#22c55e' }}></div>
              </div>
            </div>

            {/* Preview collapsed: status Merapi + (jika evakuasi) jarak & waktu dalam 1 baris */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#fee2e2', borderRadius: '8px', border: '1px solid #f87171' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#991b1b' }}>🌋 {weatherData.statusGunung}</span>
                <span style={{ fontSize: '11px', color: '#b91c1c' }}>AQI {weatherData.kualitasUdara}</span>
              </div>
              {isEvacuating && (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div style={{ backgroundColor: '#f3f4f6', padding: '8px 10px', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ display: 'block', fontSize: '10px', color: '#4b5563' }}>📍 Jarak</span>
                    <strong style={{ fontSize: '14px', color: '#111827' }}>6.7 km</strong>
                  </div>
                  <div style={{ backgroundColor: '#f3f4f6', padding: '8px 10px', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ display: 'block', fontSize: '10px', color: '#4b5563' }}>⏱️ ETA</span>
                    <strong style={{ fontSize: '14px', color: '#111827' }}>20 min</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Hint expand */}
            <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#9ca3af', textAlign: 'center' }}>
              {isSheetExpanded ? '▼ Tutup detail' : '▲ Lihat detail lengkap'}
            </p>
          </div>

          {/* Konten expanded — scrollable */}
          <div style={{ overflowY: 'auto', padding: '0 20px 20px', flexShrink: 1 }}>
            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '14px' }}>
              <PanelOverview />
            </div>
            {isEvacuating && (
              <div style={{ borderTop: '1px solid #e5e7eb', marginTop: '16px', paddingTop: '14px' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 'bold' }}>Detail Rute</h3>
                <PanelRute />
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOMBOL ALERT MINIMIZED */}
      {isAlertMinimized && (
        <div
          style={{
            position: 'absolute',
            top: isMobile ? '20px' : undefined,
            bottom: isMobile ? undefined : '32px',
            left: isMobile ? '50%' : '32px',
            transform: isMobile ? 'translateX(-50%)' : undefined,
            zIndex: 10,
            backgroundColor: '#dc2626',
            color: 'white',
            padding: '10px 16px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            border: '2px solid #991b1b',
            whiteSpace: 'nowrap',
          }}
          onClick={() => { setIsAlertMinimized(false); setShowEmergencyAlert(true); }}
        >
          ⚠️ Erupsi Gunung Berapi! (segera evakuasi)
        </div>
      )}

      {/* POP-UP PERINGATAN DARURAT */}
      {showEmergencyAlert && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
            <div style={{ backgroundColor: '#dc2626', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: 'white', fontSize: '18px', fontWeight: 'bold' }}>⚠️ PERINGATAN DARURAT</h3>
              <button onClick={handleStartEvacuation} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', lineHeight: 1, padding: 0 }}>×</button>
            </div>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>🌋</span>
              <h4 style={{ margin: '0 0 12px 0', fontSize: isMobile ? '18px' : '22px', fontWeight: 'bold', color: '#991b1b' }}>ERUPSI MERAPI TERDETEKSI!</h4>
              <p style={{ margin: '0 0 20px 0', color: '#4b5563', fontSize: '14px', lineHeight: '1.6' }}>
                Jaringan komunikasi terputus. Sistem NIRBAYA telah beralih ke <strong>Mode Offline</strong> sepenuhnya.<br /><br />
                Sistem AI kami telah menemukan rute evakuasi teraman untuk Anda. Harap segera ikuti rute biru pada peta.
              </p>
              <button onClick={handleStartEvacuation} style={{ width: '100%', padding: '14px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                MULAI EVAKUASI SEKARANG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHATBOT NIRBAYA */}
      {isChatOpen && (
        <div style={{
          position: 'fixed', top: 0, right: 0,
          width: isMobile ? '100vw' : '40vw',
          height: '100vh', zIndex: 40,
          backgroundColor: 'rgba(16,25,40,0.95)', color: 'white',
          boxShadow: '-8px 0 24px rgba(0,0,0,0.35)',
          display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '16px' }}>NIRBAYA ASSISTANT</h3>
            <button onClick={() => setIsChatOpen(false)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px', color: 'white', padding: '6px 12px', cursor: 'pointer', fontSize: '14px' }}>Tutup</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {chatMessages.map((msg, idx) => (
              <div key={idx} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', backgroundColor: msg.role === 'user' ? 'rgba(59,130,246,0.9)' : 'rgba(75,85,99,0.8)', borderRadius: '12px', padding: '10px 12px', maxWidth: '85%' }}>
                <span style={{ fontSize: '13px', color: 'white', whiteSpace: 'pre-line' }}>{msg.text}</span>
              </div>
            ))}
          </div>
          <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.2)', display: 'flex', gap: '8px' }}>
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ketik apa saja untuk demo skenario..."
              style={{ flex: 1, borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', padding: '10px', fontSize: '14px' }}
            />
            <button onClick={handleSendMessage} style={{ border: 'none', borderRadius: '8px', padding: '10px 16px', backgroundColor: '#22c55e', color: 'black', fontWeight: 'bold', cursor: 'pointer' }}>Kirim</button>
          </div>
        </div>
      )}

      {/* TOMBOL CHATBOT */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          style={{
            position: 'absolute',
            bottom: isMobile ? '210px' : '32px',
            right: '16px',
            zIndex: 10,
            backgroundColor: '#111827', color: 'white',
            padding: isMobile ? '10px 16px' : '14px 24px',
            borderRadius: '9999px',
            border: '2px solid #374151',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '10px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
          }}
        >
          <img src='/logo_nirbaya.png' alt="NIRBAYA AI" style={{ width: '36px', height: '36px' }} />
          <div style={{ textAlign: 'left' }}>
            <span style={{ display: 'block', fontWeight: 'bold', fontSize: isMobile ? '13px' : '15px' }}>NIRBAYA ASSISTANT</span>
            <span style={{ fontSize: '10px', color: '#9ca3af', letterSpacing: '1px' }}>LOCAL COMPANION</span>
          </div>
        </button>
      )}

    </div>
  );
};

export default MapDashboard;
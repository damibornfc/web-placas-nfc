'use client';
import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';

const LOGOS_DISPONIBLES = [
  { id: 'google', nombre: 'Reseñas de Google' },
  { id: 'instagram', nombre: 'Instagram' },
  { id: 'facebook', nombre: 'Facebook' },
  { id: 'whatsapp', nombre: 'WhatsApp' },
  { id: 'tiktok', nombre: 'TikTok' },
  { id: 'wifi', nombre: 'Wi-Fi' },
  { id: 'youtube', nombre: 'YouTube' },
  { id: 'mercadopago', nombre: 'Mercado Pago' },
  { id: 'tienda', nombre: 'Tienda online' },
  { id: 'menu', nombre: 'Menú digital' },
  { id: 'ninguno', nombre: 'Sin logo' },
];

const FORMATOS_PLACA = [
  { id: 'a3_8', nombre: 'Placa 9,8 x 14,2 cm (8 exactas por hoja A3)', anchoMm: 98, altoMm: 142 },
  { id: '10x15', nombre: 'Placa 10 x 15 cm', anchoMm: 100, altoMm: 150 },
  { id: '10x10', nombre: 'Calco 10 x 10 cm', anchoMm: 100, altoMm: 100 },
  { id: '6x9', nombre: 'Menú / Mini 6 x 9 cm', anchoMm: 60, altoMm: 90 },
];

export default function GeneradorQR() {
  const [modo, setModo] = useState('a3');
  const [colorQR, setColorQR] = useState('#000000');

  const [codigoInd, setCodigoInd] = useState('0010');
  const [logoInd, setLogoInd] = useState('google');
  const previewRef = useRef(null);

  const [desde, setDesde] = useState(150);
  const [cantidades, setCantidades] = useState({
    google: 1,
    instagram: 1,
    facebook: 1,
    whatsapp: 1,
    tiktok: 1,
    wifi: 1,
    youtube: 1,
    mercadopago: 1,
    tienda: 0,
    menu: 0,
    ninguno: 0,
  });
  const [fondosPorRed, setFondosPorRed] = useState({});
  const [fondoGeneral, setFondoGeneral] = useState(null);
  const [itemsGenerados, setItemsGenerados] = useState([]);
  const [generando, setGenerando] = useState(false);

  const [formatoId, setFormatoId] = useState('a3_8');
  const [qrPosX, setQrPosX] = useState(50);
  const [qrPosY, setQrPosY] = useState(55);
  const [qrSizePct, setQrSizePct] = useState(34);

  const formatoActual = FORMATOS_PLACA.find((f) => f.id === formatoId) || FORMATOS_PLACA[0];

  const dibujarLogoCentro = (ctx, size, logoTipo) => {
    if (logoTipo === 'ninguno') return;
    const c = size / 2;
    const esc = size / 2000;

    ctx.beginPath();
    ctx.arc(c, c, 265 * esc, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 14 * esc;
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();

    ctx.save();
    if (logoTipo === 'wifi') {
      ctx.strokeStyle = '#0284c7';
      ctx.fillStyle = '#0284c7';
      ctx.lineCap = 'round';
      ctx.lineWidth = 28 * esc;
      [65, 110, 155].forEach((r) => {
        ctx.beginPath();
        ctx.arc(c, c + 85 * esc, r * esc, Math.PI * 1.22, Math.PI * 1.78);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(c, c + 85 * esc, 22 * esc, 0, Math.PI * 2);
      ctx.fill();
    } else if (logoTipo === 'google') {
      const r = 115 * esc;
      ctx.lineWidth = 46 * esc;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#EA4335';
      ctx.beginPath();
      ctx.arc(c, c, r, Math.PI * 1.15, Math.PI * 1.78);
      ctx.stroke();
      ctx.strokeStyle = '#FBBC05';
      ctx.beginPath();
      ctx.arc(c, c, r, Math.PI * 0.85, Math.PI * 1.15);
      ctx.stroke();
      ctx.strokeStyle = '#34A853';
      ctx.beginPath();
      ctx.arc(c, c, r, Math.PI * 0.22, Math.PI * 0.85);
      ctx.stroke();
      ctx.strokeStyle = '#4285F4';
      ctx.beginPath();
      ctx.arc(c, c, r, -Math.PI * 0.05, Math.PI * 0.22);
      ctx.stroke();
      ctx.fillStyle = '#4285F4';
      ctx.fillRect(c, c - 22 * esc, r + 22 * esc, 44 * esc);
    } else if (logoTipo === 'instagram') {
      const grad = ctx.createLinearGradient(c - 120 * esc, c + 120 * esc, c + 120 * esc, c - 120 * esc);
      grad.addColorStop(0, '#f09433');
      grad.addColorStop(0.5, '#dc2743');
      grad.addColorStop(1, '#bc1888');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 26 * esc;
      ctx.beginPath();
      ctx.roundRect(c - 115 * esc, c - 115 * esc, 230 * esc, 230 * esc, 55 * esc);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c, c, 55 * esc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#dc2743';
      ctx.beginPath();
      ctx.arc(c + 68 * esc, c - 68 * esc, 16 * esc, 0, Math.PI * 2);
      ctx.fill();
    } else if (logoTipo === 'facebook') {
      ctx.fillStyle = '#1877F2';
      ctx.beginPath();
      ctx.arc(c, c, 145 * esc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(230 * esc) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('f', c + 6 * esc, c + 18 * esc);
    } else if (logoTipo === 'whatsapp') {
      ctx.strokeStyle = '#25D366';
      ctx.fillStyle = '#25D366';
      ctx.lineWidth = 26 * esc;
      ctx.beginPath();
      ctx.arc(c, c, 115 * esc, Math.PI * 0.72, Math.PI * 2.58);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c - 75 * esc, c + 88 * esc);
      ctx.lineTo(c - 120 * esc, c + 125 * esc);
      ctx.lineTo(c - 42 * esc, c + 108 * esc);
      ctx.fill();
      ctx.lineWidth = 22 * esc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(c + 12 * esc, c - 12 * esc, 58 * esc, Math.PI * 0.55, Math.PI * 1.15);
      ctx.stroke();
    } else if (logoTipo === 'tiktok') {
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(c, c, 145 * esc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#25F4EE';
      ctx.font = '900 ' + Math.round(190 * esc) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♪', c - 7 * esc, c + 4 * esc);
      ctx.fillStyle = '#FE2C55';
      ctx.fillText('♪', c + 7 * esc, c + 12 * esc);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('♪', c, c + 8 * esc);
    } else if (logoTipo === 'youtube') {
      ctx.fillStyle = '#FF0000';
      ctx.beginPath();
      ctx.roundRect(c - 140 * esc, c - 98 * esc, 280 * esc, 196 * esc, 45 * esc);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(c - 38 * esc, c - 52 * esc);
      ctx.lineTo(c + 62 * esc, c);
      ctx.lineTo(c - 38 * esc, c + 52 * esc);
      ctx.closePath();
      ctx.fill();
    } else if (logoTipo === 'mercadopago') {
      ctx.fillStyle = '#009EE3';
      ctx.beginPath();
      ctx.arc(c, c, 145 * esc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(125 * esc) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MP', c, c + 6 * esc);
    } else if (logoTipo === 'tienda') {
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.arc(c, c, 145 * esc, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 20 * esc;
      ctx.strokeRect(c - 68 * esc, c - 35 * esc, 136 * esc, 105 * esc);
      ctx.beginPath();
      ctx.arc(c, c - 35 * esc, 38 * esc, Math.PI, 0);
      ctx.stroke();
    } else if (logoTipo === 'menu') {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(c, c, 145 * esc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(95 * esc) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MENÚ', c, c + 4 * esc);
    }
    ctx.restore();
  };
  const generarDataURL = async (codigoStr, logoTipo, size = 500) => {
    const canvas = document.createElement('canvas');
    const urlCompleta = window.location.origin + String.fromCharCode(47) + 'p' + String.fromCharCode(47) + codigoStr;
    await QRCode.toCanvas(canvas, urlCompleta, {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: { dark: colorQR, light: '#ffffff' },
    });
    const ctx = canvas.getContext('2d');
    dibujarLogoCentro(ctx, size, logoTipo);
    return canvas.toDataURL('image/png');
  };

  useEffect(() => {
    if (modo !== 'individual' || !previewRef.current) return;
    const render = async () => {
      const urlCompleta = window.location.origin + String.fromCharCode(47) + 'p' + String.fromCharCode(47) + codigoInd;
      await QRCode.toCanvas(previewRef.current, urlCompleta, {
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: { dark: colorQR, light: '#ffffff' },
      });
      const ctx = previewRef.current.getContext('2d');
      dibujarLogoCentro(ctx, 300, logoInd);
    };
    render();
  }, [codigoInd, logoInd, colorQR, modo]);

  const generarLote = async () => {
    setGenerando(true);
    const lista = [];
    let actual = Number(desde);

    for (const item of LOGOS_DISPONIBLES) {
      const cant = Number(cantidades[item.id] || 0);
      for (let i = 0; i < cant; i++) {
        const codigoStr = String(actual).padStart(4, '0');
        const img = await generarDataURL(codigoStr, item.id, 500);
        const fondo = fondosPorRed[item.id] || fondoGeneral || null;
        lista.push({ codigo: codigoStr, logo: item.nombre, img, fondo });
        actual++;
      }
    }
    setItemsGenerados(lista);
    setGenerando(false);
  };

  const totalSeleccionado = Object.values(cantidades).reduce((a, b) => a + Number(b || 0), 0);
  const hastaStr = String(Number(desde) + Math.max(0, totalSeleccionado - 1)).padStart(4, '0');
  const desdeStr = String(desde).padStart(4, '0');

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#090d16', color: '#ffffff', fontFamily: 'sans-serif', padding: '24px' }}>
      <style>
        {'@media print { body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; } .no-print { display: none !important; } .hoja-a3 { width: 420mm !important; min-height: 297mm !important; padding: 4mm !important; margin: 0 !important; box-shadow: none !important; background: #ffffff !important; } @page { size: A3 landscape; margin: 0; } }'}
      </style>

      <div className="no-print" style={{ maxWidth: '940px', margin: '0 auto 24px auto', backgroundColor: '#111827', border: '1px solid #3b82f6', borderRadius: '16px', padding: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '900', textAlign: 'center', marginBottom: '16px' }}>
          Generador QR <span style={{ color: '#3b82f6' }}>TapPlus</span>
        </h1>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button onClick={() => setModo('a3')} style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer', backgroundColor: modo === 'a3' ? '#3b82f6' : '#1f2937', color: '#fff' }}>
            Planilla A3 Calcomanias (2,5 x 2,5 cm)
          </button>
          <button onClick={() => setModo('placa')} style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer', backgroundColor: modo === 'placa' ? '#3b82f6' : '#1f2937', color: '#fff' }}>
            Placas Completas en Hoja A3 (Stock)
          </button>
          <button onClick={() => setModo('individual')} style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer', backgroundColor: modo === 'individual' ? '#3b82f6' : '#1f2937', color: '#fff' }}>
            QR Individual
          </button>
        </div>

        {modo === 'individual' && (
          <div style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'center' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700' }}>Numero de placa (ej: 0010):</label>
            <input type="text" value={codigoInd} onChange={(e) => setCodigoInd(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', marginBottom: '12px', color: '#000' }} />
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700' }}>Version / Logo central:</label>
            <select value={logoInd} onChange={(e) => setLogoInd(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', marginBottom: '16px', color: '#000' }}>
              {LOGOS_DISPONIBLES.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
            <canvas ref={previewRef} style={{ background: '#fff', padding: '10px', borderRadius: '12px' }} />
          </div>
        )}

        {(modo === 'a3' || modo === 'placa') && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '4px' }}>Empezar desde el Nro:</label>
                <input type="number" value={desde} onChange={(e) => setDesde(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', color: '#000', fontWeight: '700' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '4px' }}>Color del QR:</label>
                <input type="color" value={colorQR} onChange={(e) => setColorQR(e.target.value)} style={{ width: '100%', height: '38px', borderRadius: '8px' }} />
              </div>
            </div>

            {modo === 'placa' && (
              <div style={{ marginBottom: '16px', backgroundColor: '#1f2937', padding: '14px', borderRadius: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '6px' }}>1. Medida del producto:</label>
                    <select value={formatoId} onChange={(e) => setFormatoId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', color: '#000', fontWeight: '700' }}>
                      {FORMATOS_PLACA.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '6px' }}>2. Diseño general (opcional si todas usan el mismo):</label>
                    <input type="file" accept="image/*" onChange={(e) => { if (e.target.files && e.target.files[0]) setFondoGeneral(URL.createObjectURL(e.target.files[0])); }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid #374151' }}>
                  <label style={{ fontSize: '12px' }}>Izquierda / Derecha (%): <input type="number" value={qrPosX} onChange={(e) => setQrPosX(e.target.value)} style={{ width: '60px', padding: '4px', borderRadius: '4px', color: '#000' }} /></label>
                  <label style={{ fontSize: '12px' }}>Arriba / Abajo (%): <input type="number" value={qrPosY} onChange={(e) => setQrPosY(e.target.value)} style={{ width: '60px', padding: '4px', borderRadius: '4px', color: '#000' }} /></label>
                  <label style={{ fontSize: '12px' }}>Tamano QR (%): <input type="number" value={qrSizePct} onChange={(e) => setQrSizePct(e.target.value)} style={{ width: '60px', padding: '4px', borderRadius: '4px', color: '#000' }} /></label>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px', marginBottom: '16px', backgroundColor: '#1f2937', padding: '14px', borderRadius: '12px' }}>
              {LOGOS_DISPONIBLES.map((l) => (
                <div key={l.id} style={{ backgroundColor: '#111827', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: modo === 'placa' ? '6px' : '0' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700' }}>{l.nombre}:</label>
                    <input type="number" min="0" value={cantidades[l.id]} onChange={(e) => setCantidades({ ...cantidades, [l.id]: e.target.value })} style={{ width: '65px', padding: '5px', borderRadius: '6px', color: '#000', fontWeight: '700' }} />
                  </div>
                  {modo === 'placa' && (
                    <input type="file" accept="image/*" style={{ fontSize: '11px', width: '100%' }} onChange={(e) => { if (e.target.files && e.target.files[0]) setFondosPorRed({ ...fondosPorRed, [l.id]: URL.createObjectURL(e.target.files[0]) }); }} />
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={generarLote} disabled={generando} style={{ padding: '12px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#2563eb', color: '#fff', fontWeight: '800', cursor: 'pointer' }}>
                {generando ? 'Generando...' : 'Generar ' + totalSeleccionado + ' codigos (#' + desdeStr + ' al #' + hastaStr + ')'}
              </button>
              {itemsGenerados.length > 0 && (
{itemsGenerados.length > 0 && (
                <button onClick={() => window.print()} style={{ padding: '12px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#16a34a', color: '#fff', fontWeight: '800', cursor: 'pointer' }}>
                  Imprimir / Guardar PDF (Hoja A3 100%)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {modo === 'a3' && itemsGenerados.length > 0 && (
        <div className="hoja-a3" style={{ width: '420mm', backgroundColor: '#ffffff', color: '#000000', margin: '0 auto', padding: '8mm', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'repeat(14, 25mm)', gap: '3mm', justifyContent: 'center' }}>
          {itemsGenerados.map((item) => (
            <div key={item.codigo} style={{ width: '25mm', height: '25mm', border: '0.2mm solid #94a3b8', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.8mm' }}>
              <img src={item.img} alt={item.codigo} style={{ width: '20.5mm', height: '20.5mm', display: 'block' }} />
              <span style={{ fontSize: '5.5pt', fontWeight: '700', fontFamily: 'monospace', lineHeight: 1, marginTop: '0.5mm' }}>#{item.codigo}</span>
            </div>
          ))}
        </div>
      )}

      {modo === 'placa' && itemsGenerados.length > 0 && (
        <div className="hoja-a3" style={{ width: '420mm', backgroundColor: '#ffffff', color: '#000000', margin: '0 auto', padding: '4mm', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', gap: '3mm', justifyContent: 'center', alignContent: 'flex-start' }}>
          {itemsGenerados.map((item) => (
            <div key={item.codigo} style={{ position: 'relative', width: formatoActual.anchoMm + 'mm', height: formatoActual.altoMm + 'mm', border: '0.2mm solid #cbd5e1', overflow: 'hidden', pageBreakInside: 'avoid', boxSizing: 'border-box' }}>
              {item.fondo && <img src={item.fondo} alt="Fondo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              <img src={item.img} alt={item.codigo} style={{ position: 'absolute', left: qrPosX + '%', top: qrPosY + '%', transform: 'translate(-50%, -50%)', width: qrSizePct + '%' }} />
              <span style={{ position: 'absolute', bottom: '2mm', right: '3mm', fontSize: '6pt', fontWeight: '700', color: '#475569', backgroundColor: 'rgba(255,255,255,0.85)', padding: '1px 4px', borderRadius: '3px' }}>#{item.codigo}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

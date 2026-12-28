'use client';
import { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

function ContenidoPlaca() {
  const { codigo } = useParams();
  const searchParams = useSearchParams();
  const modoEdicionForzado = searchParams.get('editar') === '1';

  const [placa, setPlaca] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [pinIngresado, setPinIngresado] = useState('');
  const [tipoDestino, setTipoDestino] = useState('url');
  const [urlDestino, setUrlDestino] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [linkGoogle, setLinkGoogle] = useState('');
  const [linkInstagram, setLinkInstagram] = useState('');
  const [linkWhatsapp, setLinkWhatsapp] = useState('');
  const [linkMenu, setLinkMenu] = useState('');
  const [nombreComercio, setNombreComercio] = useState('');
  const [mpTitular, setMpTitular] = useState('');
  const [mpAlias, setMpAlias] = useState('');
  const [mpCvu, setMpCvu] = useState('');
  const [copiadoCampo, setCopiadoCampo] = useState('');
  const [nuevoPin, setNuevoPin] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [mostrarFiltroResena, setMostrarFiltroResena] = useState(false);
  const [estrellasElegidas, setEstrellasElegidas] = useState(0);
  const [comentarioPrivado, setComentarioPrivado] = useState('');

  useEffect(() => {
    async function cargarPlaca() {
      const { data, error } = await supabase
        .from('placas')
        .select('*')
        .eq('codigo', codigo)
        .single();

      if (error || !data) {
        setCargando(false);
        return;
      }

      const nuevosClics = (data.clics || 0) + 1;
      if (data.activada && !modoEdicionForzado) {
        await supabase.from('placas').update({ clics: nuevosClics }).eq('codigo', codigo);
        data.clics = nuevosClics;
      }

      setPlaca(data);
      setTipoDestino(data.tipo_destino || 'url');
      setUrlDestino(data.url_destino || '');
      setWifiSsid(data.wifi_ssid || '');
      setWifiPassword(data.wifi_password || '');
      setLinkGoogle(data.link_google || '');
      setLinkInstagram(data.link_instagram || '');
      setLinkWhatsapp(data.link_whatsapp || '');
      setLinkMenu(data.link_menu || '');
      setNombreComercio(data.nombre_comercio || '');
      setMpTitular(data.mp_titular || '');
      setMpAlias(data.mp_alias || '');
      setMpCvu(data.mp_cvu || '');

      const proVigente = data.pro_hasta && new Date(data.pro_hasta) > new Date();

      if (data.activada && !modoEdicionForzado) {
        if (data.tipo_destino === 'multi' && proVigente) {
          setCargando(false);
          return;
        }
        if (data.tipo_destino === 'wifi') {
          setCargando(false);
          return;
        }
        if (data.tipo_destino === 'mercadopago') {
          setCargando(false);
          return;
        }
        if (data.url_destino) {
          let link = data.url_destino.trim();
          if (!link.startsWith('http://') && !link.startsWith('https://')) {
            link = 'https://' + link;
          }
          window.location.replace(link);
          return;
        }
      }
      setCargando(false);
    }
    if (codigo) cargarPlaca();
  }, [codigo, modoEdicionForzado]);

  const verificarPin = (e) => {
    e.preventDefault();
    if (placa && pinIngresado.trim() === String(placa.pin).trim()) {
      setAutenticado(true);
      setMensaje('');
    } else {
      setMensaje('PIN incorrecto. Intentá nuevamente.');
    }
  };

  const copiarTexto = (texto, campo) => {
    if (!texto) return;
    navigator.clipboard.writeText(texto);
    setCopiadoCampo(campo);
    setTimeout(() => setCopiadoCampo(''), 2500);
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    const pinFinal = placa.activada ? placa.pin : nuevoPin.trim();
    if (!pinFinal || pinFinal.length < 4) {
      setMensaje('Por favor elegí un PIN de al menos 4 números.');
      return;
    }

    if (tipoDestino === 'mercadopago' && !mpAlias.trim() && !mpCvu.trim()) {
      setMensaje('Ingresá al menos un Alias o un CVU para cobrar.');
      return;
    }

    let fechaPro = placa.pro_hasta;
    if (!placa.activada && !fechaPro) {
      const en30Dias = new Date();
      en30Dias.setDate(en30Dias.getDate() + 30);
      fechaPro = en30Dias.toISOString();
    }

    const { error } = await supabase
      .from('placas')
      .update({
        activada: true,
        pin: pinFinal,
        tipo_destino: tipoDestino,
        url_destino: urlDestino,
        wifi_ssid: wifiSsid,
        wifi_password: wifiPassword,
        link_google: linkGoogle,
        link_instagram: linkInstagram,
        link_whatsapp: linkWhatsapp,
        link_menu: linkMenu,
        nombre_comercio: nombreComercio.trim(),
        mp_titular: mpTitular.trim(),
        mp_alias: mpAlias.trim(),
        mp_cvu: mpCvu.trim(),
        pro_hasta: fechaPro
      })
      .eq('codigo', codigo);

    if (error) {
      setMensaje('Error al guardar. Revisá los datos.');
    } else {
      alert('¡Placa configurada con éxito!');
      window.location.href = '/p/' + codigo;
    }
  };
  // FIN PARTE 1
  if (cargando) {
    return <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>Cargando...</div>;
  }

  if (!placa) {
    return <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>Placa no encontrada. Verificá el código.</div>;
  }

  const hoy = new Date();
  const fechaVencimiento = placa.pro_hasta ? new Date(placa.pro_hasta) : null;
  const proVigente = fechaVencimiento && fechaVencimiento > hoy;
  const diasRestantes = proVigente ? Math.ceil((fechaVencimiento - hoy) / (1000 * 60 * 60 * 24)) : 0;

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'mercadopago') {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '420px', margin: '30px auto', padding: '26px', textAlign: 'center', backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '20px', border: '1px solid #009ee3' }}>
        <div style={{ display: 'inline-block', backgroundColor: '#009ee3', color: '#ffffff', fontSize: '11px', fontWeight: '900', padding: '4px 12px', borderRadius: '20px', letterSpacing: '1px', marginBottom: '12px' }}>
          PAGO CON TRANSFERENCIA / MERCADO PAGO
        </div>

        <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '4px', color: '#ffffff' }}>
          {placa.nombre_comercio || 'Transferir al Comercio'}
        </h2>

        {placa.mp_titular && (
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
            Titular: <strong style={{ color: '#e2e8f0' }}>{placa.mp_titular}</strong>
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
          {placa.mp_alias && (
            <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '14px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>Alias</div>
              <div style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '0.5px', wordBreak: 'break-all', marginBottom: '12px' }}>
                {placa.mp_alias}
              </div>
              <button
                type="button"
                onClick={() => copiarTexto(placa.mp_alias, 'alias')}
                style={{ width: '100%', padding: '12px', backgroundColor: copiadoCampo === 'alias' ? '#22c55e' : '#009ee3', color: '#ffffff', fontWeight: '800', borderRadius: '10px', border: 'none', fontSize: '15px', cursor: 'pointer' }}
              >
                {copiadoCampo === 'alias' ? '✓ ¡Alias Copiado!' : '📋 Copiar Alias'}
              </button>
            </div>
          )}

          {placa.mp_cvu && (
            <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '14px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>CVU / CBU</div>
              <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '1px', wordBreak: 'break-all', marginBottom: '12px' }}>
                {placa.mp_cvu}
              </div>
              <button
                type="button"
                onClick={() => copiarTexto(placa.mp_cvu, 'cvu')}
                style={{ width: '100%', padding: '12px', backgroundColor: copiadoCampo === 'cvu' ? '#22c55e' : '#334155', color: '#ffffff', fontWeight: '800', borderRadius: '10px', border: '1px solid #475569', fontSize: '14px', cursor: 'pointer' }}
              >
                {copiadoCampo === 'cvu' ? '✓ ¡CVU Copiado!' : '📋 Copiar CVU / CBU'}
              </button>
            </div>
          )}

          <a
            href="mercadopago://"
            style={{ display: 'block', marginTop: '6px', padding: '14px', backgroundColor: '#ffffff', color: '#0f172a', fontWeight: '900', borderRadius: '12px', textDecoration: 'none', fontSize: '15px' }}
          >
            Abrir app Mercado Pago ↗
          </a>
        </div>

        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '18px' }}>
          1. Copiá el Alias o CVU &nbsp;•&nbsp; 2. Abrí tu billetera o banco &nbsp;•&nbsp; 3. Pegá y transferí
        </p>

        <div style={{ marginTop: '24px' }}>
          <a href={'/p/' + codigo + '?editar=1'} style={{ fontSize: '12px', color: '#64748b', textDecoration: 'none' }}>Soy el dueño (Editar)</a>
        </div>
      </main>
    );
  }

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'wifi') {
    return (
      <main style={{ fontFamily: 'sans-serif', maxWidth: '420px', margin: '40px auto', padding: '24px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '16px' }}>
        <h2>Conectate a nuestro Wi-Fi</h2>
        <p style={{ fontSize: '1.1rem' }}><strong>Red:</strong> {placa.wifi_ssid}</p>
        <p style={{ fontSize: '1.2rem', backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '8px' }}>
          <strong>Contraseña:</strong> {placa.wifi_password}
        </p>
        <button
          onClick={() => navigator.clipboard.writeText(placa.wifi_password)}
          style={{ marginTop: '12px', padding: '12px 24px', backgroundColor: '#111', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
        >
          Copiar contraseña
        </button>
        <div style={{ marginTop: '30px' }}>
          <a href={'/p/' + codigo + '?editar=1'} style={{ fontSize: '0.85rem', color: '#888' }}>Soy el dueño (Editar)</a>
        </div>
      </main>
    );
  }
  // FIN PARTE 2
  if (cargando) {
    return <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>Cargando...</div>;
  }

  if (!placa) {
    return <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>Placa no encontrada. Verificá el código.</div>;
  }

  const hoy = new Date();
  const fechaVencimiento = placa.pro_hasta ? new Date(placa.pro_hasta) : null;
  const proVigente = fechaVencimiento && fechaVencimiento > hoy;
  const diasRestantes = proVigente ? Math.ceil((fechaVencimiento - hoy) / (1000 * 60 * 60 * 24)) : 0;

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'mercadopago') {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '420px', margin: '30px auto', padding: '26px', textAlign: 'center', backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '20px', border: '1px solid #009ee3' }}>
        <div style={{ display: 'inline-block', backgroundColor: '#009ee3', color: '#ffffff', fontSize: '11px', fontWeight: '900', padding: '4px 12px', borderRadius: '20px', letterSpacing: '1px', marginBottom: '12px' }}>
          PAGO CON TRANSFERENCIA / MERCADO PAGO
        </div>

        <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '4px', color: '#ffffff' }}>
          {placa.nombre_comercio || 'Transferir al Comercio'}
        </h2>

        {placa.mp_titular && (
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
            Titular: <strong style={{ color: '#e2e8f0' }}>{placa.mp_titular}</strong>
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
          {placa.mp_alias && (
            <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '14px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>Alias</div>
              <div style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '0.5px', wordBreak: 'break-all', marginBottom: '12px' }}>
                {placa.mp_alias}
              </div>
              <button
                type="button"
                onClick={() => copiarTexto(placa.mp_alias, 'alias')}
                style={{ width: '100%', padding: '12px', backgroundColor: copiadoCampo === 'alias' ? '#22c55e' : '#009ee3', color: '#ffffff', fontWeight: '800', borderRadius: '10px', border: 'none', fontSize: '15px', cursor: 'pointer' }}
              >
                {copiadoCampo === 'alias' ? '✓ ¡Alias Copiado!' : '📋 Copiar Alias'}
              </button>
            </div>
          )}

          {placa.mp_cvu && (
            <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '14px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>CVU / CBU</div>
              <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '1px', wordBreak: 'break-all', marginBottom: '12px' }}>
                {placa.mp_cvu}
              </div>
              <button
                type="button"
                onClick={() => copiarTexto(placa.mp_cvu, 'cvu')}
                style={{ width: '100%', padding: '12px', backgroundColor: copiadoCampo === 'cvu' ? '#22c55e' : '#334155', color: '#ffffff', fontWeight: '800', borderRadius: '10px', border: '1px solid #475569', fontSize: '14px', cursor: 'pointer' }}
              >
                {copiadoCampo === 'cvu' ? '✓ ¡CVU Copiado!' : '📋 Copiar CVU / CBU'}
              </button>
            </div>
          )}

          <a
            href="mercadopago://"
            style={{ display: 'block', marginTop: '6px', padding: '14px', backgroundColor: '#ffffff', color: '#0f172a', fontWeight: '900', borderRadius: '12px', textDecoration: 'none', fontSize: '15px' }}
          >
            Abrir app Mercado Pago ↗
          </a>
        </div>

        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '18px' }}>
          1. Copiá el Alias o CVU &nbsp;•&nbsp; 2. Abrí tu billetera o banco &nbsp;•&nbsp; 3. Pegá y transferí
        </p>

        <div style={{ marginTop: '24px' }}>
          <a href={'/p/' + codigo + '?editar=1'} style={{ fontSize: '12px', color: '#64748b', textDecoration: 'none' }}>Soy el dueño (Editar)</a>
        </div>
      </main>
    );
  }

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'wifi') {
    return (
      <main style={{ fontFamily: 'sans-serif', maxWidth: '420px', margin: '40px auto', padding: '24px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '16px' }}>
        <h2>Conectate a nuestro Wi-Fi</h2>
        <p style={{ fontSize: '1.1rem' }}><strong>Red:</strong> {placa.wifi_ssid}</p>
        <p style={{ fontSize: '1.2rem', backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '8px' }}>
          <strong>Contraseña:</strong> {placa.wifi_password}
        </p>
        <button
          onClick={() => navigator.clipboard.writeText(placa.wifi_password)}
          style={{ marginTop: '12px', padding: '12px 24px', backgroundColor: '#111', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
        >
          Copiar contraseña
        </button>
        <div style={{ marginTop: '30px' }}>
          <a href={'/p/' + codigo + '?editar=1'} style={{ fontSize: '0.85rem', color: '#888' }}>Soy el dueño (Editar)</a>
        </div>
      </main>
    );
  }
  // FIN PARTE 2
  const formatearUrl = (u) => {
    if (!u) return '';
    const limpio = u.trim();
    return limpio.startsWith('http://') || limpio.startsWith('https://') ? limpio : 'https://' + limpio;
  };

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'multi' && proVigente) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '420px', margin: '40px auto', padding: '26px', textAlign: 'center', backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '20px', border: '1px solid #38bdf8' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '900', marginBottom: '6px' }}>¡Gracias por visitarnos!</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '22px' }}>Elegí cómo querés conectar con nosotros</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {placa.link_google && !mostrarFiltroResena && (
            <button
              type="button"
              onClick={() => setMostrarFiltroResena(true)}
              style={{ display: 'block', width: '100%', padding: '14px', backgroundColor: '#38bdf8', color: '#090d16', fontWeight: '800', borderRadius: '12px', border: 'none', fontSize: '15px', cursor: 'pointer' }}
            >
              ⭐ Dejanos tu Reseña en Google
            </button>
          )}

          {placa.link_google && mostrarFiltroResena && (
            <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '14px', border: '1px solid #38bdf8', textAlign: 'center' }}>
              <div style={{ fontSize: '15px', fontWeight: '800', marginBottom: '10px', color: '#ffffff' }}>
                ¿Cómo fue tu experiencia hoy?
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (num >= 4) {
                        window.location.href = formatearUrl(placa.link_google);
                      } else {
                        setEstrellasElegidas(num);
                      }
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid #38bdf8',
                      backgroundColor: estrellasElegidas === num ? '#38bdf8' : '#0f172a',
                      color: estrellasElegidas === num ? '#090d16' : '#facc15',
                      fontWeight: '900',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    {num}★
                  </button>
                ))}
              </div>

              {estrellasElegidas > 0 && estrellasElegidas <= 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  <textarea
                    rows={3}
                    placeholder="Contanos qué pasó para que podamos mejorar..."
                    value={comentarioPrivado}
                    onChange={(e) => setComentarioPrivado(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '13px' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const telLimpio = (placa.link_whatsapp || '').replace(/\D/g, '');
                      if (telLimpio) {
  const msg = encodeURIComponent('Hola, califiqué con ' + estrellasElegidas + ' estrellas y quería comentarles: ' + comentarioPrivado);
  window.location.href = 'https://wa.me' + telLimpio + '?text=' + msg;

                      } else {
                        alert('¡Muchas gracias por tu comentario! Lo tendremos en cuenta para mejorar.');
                        setMostrarFiltroResena(false);
                        setEstrellasElegidas(0);
                      }
                    }}
                    style={{ padding: '10px', backgroundColor: '#25d366', color: '#090d16', fontWeight: '800', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px' }}
                  >
                    Enviar comentario privado
                  </button>
                </div>
              )}
            </div>
          )}
          {placa.link_instagram && (
            <a href={formatearUrl(placa.link_instagram)} style={{ display: 'block', padding: '14px', background: 'linear-gradient(45deg, #f09433, #dc2743, #bc1888)', color: '#ffffff', fontWeight: '800', borderRadius: '12px', textDecoration: 'none' }}>
              📸 Seguinos en Instagram
            </a>
          )}
          {placa.link_whatsapp && (
            <a href={placa.link_whatsapp.includes('http') || placa.link_whatsapp.includes('wa.me') ? formatearUrl(placa.link_whatsapp) : 'https://wa.me/' + placa.link_whatsapp.replace(/\D/g, '')} style={{ display: 'block', padding: '14px', backgroundColor: '#25d366', color: '#090d16', fontWeight: '800', borderRadius: '12px', textDecoration: 'none' }}>
              💬 Escribinos por WhatsApp
            </a>
          )}
          {placa.link_menu && (
            <a href={formatearUrl(placa.link_menu)} style={{ display: 'block', padding: '14px', backgroundColor: '#1e293b', color: '#ffffff', border: '1px solid #38bdf8', fontWeight: '800', borderRadius: '12px', textDecoration: 'none' }}>
              📋 Ver Menú / Catálogo
            </a>
          )}
        </div>
        <div style={{ marginTop: '28px' }}>
          <a href={'/p/' + codigo + '?editar=1'} style={{ fontSize: '12px', color: '#64748b', textDecoration: 'none' }}>Soy el dueño (Editar)</a>
        </div>
      </main>
    );
  }
  // FIN PARTE 3A
  if (placa.activada && !autenticado) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '400px', margin: '60px auto', padding: '28px', border: '1px solid #e2e8f0', borderRadius: '16px', textAlign: 'center' }}>
        <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
        <h2 style={{ marginBottom: '6px' }}>Placa #{codigo} Protegida</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
          Ingresá el PIN secreto para ver las estadísticas o cambiar el enlace de esta placa.
        </p>
        <form onSubmit={verificarPin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="password"
            inputMode="numeric"
            required
            maxLength={6}
            placeholder="Ingresá tu PIN"
            value={pinIngresado}
            onChange={(e) => setPinIngresado(e.target.value)}
            style={{ padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '18px', fontWeight: '700', textAlign: 'center', letterSpacing: '4px' }}
          />
          <button
            type="submit"
            style={{ padding: '14px', backgroundColor: '#0f172a', color: '#38bdf8', fontWeight: '800', border: 'none', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer' }}
          >
            Desbloquear Placa
          </button>
        </form>
        {mensaje && <p style={{ color: '#ef4444', fontWeight: '600', marginTop: '14px', fontSize: '14px' }}>{mensaje}</p>}
      </main>
    );
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '480px', margin: '30px auto', padding: '24px', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '6px' }}>
        {placa.activada ? 'Configurar Placa #' + codigo : 'Activar tu Placa TapPlus #' + codigo}
      </h2>

      {placa.activada && (
        <div style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '16px', borderRadius: '12px', marginBottom: '18px', textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase' }}>Estadísticas de tu Placa</div>
          <div style={{ fontSize: '32px', fontWeight: '900', margin: '4px 0' }}>{placa.clics || 0} <span style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8' }}>toques / escaneos</span></div>
          {proVigente ? (
            <div style={{ fontSize: '12px', color: '#4ade80', fontWeight: '700' }}>✓ TapPlus Pro activo ({diasRestantes} días restantes)</div>
          ) : (
            <div style={{ marginTop: '8px' }}>
              <div style={{ fontSize: '12px', color: '#f87171', marginBottom: '6px' }}>Período de prueba Pro finalizado (Modo Free activo)</div>
              <a href="https://wa.me/5492954535776" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', backgroundColor: '#38bdf8', color: '#090d16', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '800', textDecoration: 'none' }}>
                Renovar TapPlus Pro ($2.500/mes)
              </a>
            </div>
          )}
        </div>
      )}

      <form onSubmit={guardarCambios} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <label style={{ fontWeight: '700', fontSize: '14px' }}>
          ¿Qué querés que abra al acercar el celular?
          <select value={tipoDestino} onChange={(e) => setTipoDestino(e.target.value)} style={{ width: '100%', padding: '12px', marginTop: '6px', borderRadius: '8px', border: '1px solid #ccc' }}>
            <option value="url">Enlace directo (Google Reseñas, Instagram, WhatsApp, Web)</option>
            <option value="mercadopago">Cobrar con Mercado Pago / Transferencia (Alias y CVU)</option>
            <option value="multi">Multi-enlace Pro (Botones: Google + IG + WhatsApp + Menú)</option>
            <option value="wifi">Red Wi-Fi del local</option>
          </select>
        </label>

        {tipoDestino === 'url' && (
          <label style={{ fontWeight: '700', fontSize: '14px' }}>
            Pegá tu enlace de destino:
            <input type="text" required placeholder="https://g.page" value={urlDestino} onChange={(e) => setUrlDestino(e.target.value)} style={{ width: '100%', padding: '12px', marginTop: '6px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </label>
        )}

        {tipoDestino === 'mercadopago' && (
          <div style={{ backgroundColor: '#f0f9ff', padding: '14px', borderRadius: '10px', border: '1px solid #bae6fd', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#0369a1' }}>Datos para recibir pagos por transferencia o Mercado Pago:</div>
            <input type="text" placeholder="Nombre del comercio (Ej: Kiosco Central)" value={nombreComercio} onChange={(e) => setNombreComercio(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Nombre del titular de la cuenta" value={mpTitular} onChange={(e) => setMpTitular(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Alias (Ej: kiosco.central.mp)" value={mpAlias} onChange={(e) => setMpAlias(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" inputMode="numeric" placeholder="CVU o CBU de 22 dígitos (opcional)" value={mpCvu} onChange={(e) => setMpCvu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </div>
        )}

        {tipoDestino === 'multi' && (
          <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#0284c7' }}>Completá los botones que quieras mostrar (los vacíos se ocultan):</div>
            <input type="text" placeholder="Link Reseñas de Google (opcional)" value={linkGoogle} onChange={(e) => setLinkGoogle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Link de Instagram (opcional)" value={linkInstagram} onChange={(e) => setLinkInstagram(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="WhatsApp ej: 5492954... (obligatorio p/ recibir reseñas de 1-3★)" value={linkWhatsapp} onChange={(e) => setLinkWhatsapp(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Link de Menú Digital o Web (opcional)" value={linkMenu} onChange={(e) => setLinkMenu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Link de respaldo cuando venza Pro (ej: Google)" value={urlDestino} onChange={(e) => setUrlDestino(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </div>
        )}

        {tipoDestino === 'wifi' && (
          <>
            <label style={{ fontWeight: '700', fontSize: '14px' }}>
              Nombre de la red Wi-Fi:
              <input type="text" required placeholder="Ej: Cafe_Clientes" value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} style={{ width: '100%', padding: '12px', marginTop: '6px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </label>
            <label style={{ fontWeight: '700', fontSize: '14px' }}>
              Contraseña del Wi-Fi:
              <input type="text" required placeholder="Contraseña" value={wifiPassword} onChange={(e) => setWifiPassword(e.target.value)} style={{ width: '100%', padding: '12px', marginTop: '6px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </label>
          </>
        )}

        {!placa.activada && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px' }}>
              Creá tu PIN secreto (o generá uno automático):
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="text" required maxLength={6} placeholder="Ej: 1234" value={nuevoPin} onChange={(e) => setNuevoPin(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', fontWeight: '700', textAlign: 'center' }} />
              <button
                type="button"
                onClick={() => setNuevoPin(String(Math.floor(1000 + Math.random() * 9000)))}
                style={{ padding: '0 14px', backgroundColor: '#0f172a', color: '#38bdf8', border: '1px solid #38bdf8', borderRadius: '8px', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}
              >
                🎲 Generar PIN
              </button>
            </div>
            <small style={{ color: '#64748b' }}>Anotalo o sacale captura. Incluye 30 días gratis de TapPlus Pro al activar.</small>
          </div>
        )}

        <button type="submit" style={{ padding: '14px', backgroundColor: '#2563eb', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer' }}>
          Guardar y Activar Placa
        </button>
      </form>
      {mensaje && <p style={{ color: 'red', textAlign: 'center', marginTop: '12px' }}>{mensaje}</p>}
    </main>
  );
}

export default function PaginaPlaca() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'sans-serif' }}>Cargando...</div>}>
      <ContenidoPlaca />
    </Suspense>
  );
}

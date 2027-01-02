'use client';
import { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

function ContenidoPlaca() {
  const { codigo } = useParams();
  const searchParams = useSearchParams();
  const modoEdicionForzado = searchParams.get('edit') === 'true';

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
  const [mpAlias, setMpAlias] = useState('');
  const [mpCvu, setMpCvu] = useState('');
  const [mpTitular, setMpTitular] = useState('');
  const [copiadoTexto, setCopiadoTexto] = useState('');
  const [mostrarDatosMp, setMostrarDatosMp] = useState(false);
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
      setMpAlias(data.mp_alias || '');
      setMpCvu(data.mp_cvu || '');
      setMpTitular(data.mp_titular || '');

      if (data.activada && !modoEdicionForzado) {
              if (data.tipo_destino === 'wifi' || data.tipo_destino === 'mercadopago' || data.tipo_destino === 'multi') {
                
            
          setCargando(false);
          return;
        }
        if (data.url_destino) {
          let link = data.url_destino.trim();
          if (!link.startsWith('http://') && !link.startsWith('https://')) {
            link = 'https://' + link;
          }
          setUrlDestino(link);
          setCargando(false);
          return;
        }
      
          
          
          

          
        
      }
      setCargando(false);
    }
    if (codigo) cargarPlaca();
  }, [codigo, modoEdicionForzado]);

  const copiarAlPortapapeles = (texto, etiqueta) => {
    if (!texto) return;
    navigator.clipboard.writeText(texto);
    setCopiadoTexto(etiqueta);
    setTimeout(() => setCopiadoTexto(''), 2500);
  };

  const verificarPin = (e) => {
    e.preventDefault();
    if (placa && pinIngresado.trim() === String(placa.pin).trim()) {
      setAutenticado(true);
      setMensaje('');
    } else {
      setMensaje('PIN incorrecto. Intentá nuevamente.');
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    const pinFinal = placa.activada ? placa.pin : nuevoPin.trim();
    if (!pinFinal || pinFinal.length < 4) {
      setMensaje('Por favor elegí un PIN de al menos 4 dígitos.');
      return;
    }

    if (tipoDestino === 'mercadopago' && !mpAlias.trim() && !mpCvu.trim()) {
      setMensaje('Ingresá al menos un Alias o CVU de Mercado Pago.');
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
        nombre_comercio: nombreComercio,
        mp_alias: mpAlias,
        mp_cvu: mpCvu,
        mp_titular: mpTitular,
        pro_hasta: fechaPro
      })
      .eq('codigo', codigo);

    if (error) {
      setMensaje('Error al guardar. Revisá tu conexión.');
    } else {
      alert('¡Placa configurada con éxito!');
      window.location.href = '/p/' + codigo;
    }
  };
  if (cargando) {
    return <div style={{ textAlign: 'center', padding: '40px', fontFamily: 'sans-serif' }}>Cargando placa...</div>;
  }

  if (!placa) {
    return <div style={{ textAlign: 'center', padding: '40px', fontFamily: 'sans-serif' }}>Placa no encontrada.</div>;
  }

  const hoy = new Date();
  const fechaVencimiento = placa.pro_hasta ? new Date(placa.pro_hasta) : null;
  const proVigente = fechaVencimiento && fechaVencimiento > hoy;
  const diasRestantes = proVigente ? Math.ceil((fechaVencimiento - hoy) / (1000 * 60 * 60 * 24)) : 0;

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'wifi') {
    return (
      <main style={{ fontFamily: 'sans-serif', maxWidth: '420px', margin: '0 auto', padding: '32px 20px', textAlign: 'center' }}>
        <h2>Conectate a nuestro Wi-Fi</h2>
        <p style={{ fontSize: '1.1rem' }}><strong>Red:</strong> {placa.wifi_ssid}</p>
        <p style={{ fontSize: '1.2rem', backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '10px' }}>
          <strong>Contraseña:</strong> {placa.wifi_password}
        </p>
        <button
          onClick={() => copiarAlPortapapeles(placa.wifi_password, 'wifi')}
          style={{ marginTop: '12px', padding: '12px 20px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
        >
          {copiadoTexto === 'wifi' ? '¡Contraseña copiada!' : 'Copiar contraseña'}
        </button>
        <div style={{ marginTop: '30px' }}>
          <a href={'/p/' + codigo + '?edit=true'} style={{ color: '#64748b', fontSize: '13px', textDecoration: 'none' }}>⚙️ Configurar placa</a>
        </div>
      </main>
    );
  }

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'mercadopago') {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '420px', margin: '0 auto', padding: '28px 20px', textAlign: 'center' }}>
        <div style={{ backgroundColor: '#009ee3', color: '#fff', padding: '18px', borderRadius: '16px', marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', opacity: 0.9, fontWeight: '600' }}>PAGO CON TRANSFERENCIA</div>
          <h2 style={{ fontSize: '22px', margin: '6px 0 0 0' }}>
            {placa.nombre_comercio || placa.mp_titular || 'Mercado Pago'}
          </h2>
        </div>

        {placa.mp_titular && (
          <div style={{ marginBottom: '14px', fontSize: '14px', color: '#475569' }}>
            <strong>Titular:</strong> {placa.mp_titular}
          </div>
        )}

        {placa.mp_alias && (
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '16px', marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', marginBottom: '4px' }}>ALIAS</div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', wordBreak: 'break-all', marginBottom: '12px' }}>
              {placa.mp_alias}
            </div>
            <button
              type="button"
              onClick={() => copiarAlPortapapeles(placa.mp_alias, 'alias')}
              style={{ width: '100%', padding: '12px', backgroundColor: '#009ee3', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
            >
              {copiadoTexto === 'alias' ? '✅ ¡Alias copiado!' : '📋 Copiar Alias'}
            </button>
          </div>
        )}

        {placa.mp_cvu && (
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '16px', marginBottom: '18px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', marginBottom: '4px' }}>CVU / CBU</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-all', marginBottom: '12px' }}>
              {placa.mp_cvu}
            </div>
            <button
              type="button"
              onClick={() => copiarAlPortapapeles(placa.mp_cvu, 'cvu')}
              style={{ width: '100%', padding: '11px', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '14px', cursor: 'pointer' }}
            >
              {copiadoTexto === 'cvu' ? '✅ ¡CVU copiado!' : '📋 Copiar CVU'}
            </button>
          </div>
        )}

        <a
            href={
              placa.url_destino && placa.url_destino.trim()
                ? formatearUrl(placa.url_destino)
                : 'https://mercadopago.com.ar'
            }
            rel="noopener noreferrer"
            style={{
              display: 'block',
              width: '100%',
              padding: '15px',
              backgroundColor: '#009ee3',
              color: '#ffffff',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '16px',
              textAlign: 'center',
              marginTop: '14px'
            }}
          >
            💸 Abrir Mercado Pago
          </a>
        
      
          
            
              
      
        
     
      

        <div style={{ marginTop: '28px' }}>
          <a href={'/p/' + codigo + '?edit=true'} style={{ color: '#64748b', fontSize: '13px', textDecoration: 'none' }}>⚙️ Configurar placa</a>
        </div>
      </main>
    );
  }
const formatearUrl = (u) => {
    if (!u) return '';
    const limpio = u.trim();
    return limpio.startsWith('http://') || limpio.startsWith('https://') ? limpio : 'https://' + limpio;
  };

  if (placa.activada && !modoEdicionForzado && placa.tipo_destino === 'multi') {
    const tieneMp = Boolean(placa.mp_alias || placa.mp_cvu);
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '420px', margin: '0 auto', padding: '28px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '6px' }}>
          {placa.nombre_comercio || '¡Gracias por visitarnos!'}
        </h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '22px' }}>
          Elegí una opción para continuar
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {placa.link_google && !mostrarFiltroResena && (
            <button
              type="button"
              onClick={() => setMostrarFiltroResena(true)}
              style={{ display: 'block', width: '100%', padding: '15px', backgroundColor: '#facc15', color: '#0f172a', border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
            >
              ⭐ Dejanos tu Reseña en Google
            </button>
          )}

          {placa.link_google && mostrarFiltroResena && (
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px' }}>
              <div style={{ fontSize: '15px', fontWeight: '700', marginBottom: '12px' }}>
                ¿Cómo fue tu experiencia?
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
                      border: '1px solid #cbd5e1',
                      backgroundColor: estrellasElegidas === num ? '#0f172a' : '#fff',
                      color: estrellasElegidas === num ? '#fff' : '#0f172a',
                      fontWeight: '900',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    {num}★
                  </button>
                ))}
              </div>

              {estrellasElegidas > 0 && estrellasElegidas < 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <textarea
                    rows={3}
                    placeholder="Contanos qué podemos mejorar..."
                    value={comentarioPrivado}
                    onChange={(e) => setComentarioPrivado(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const telLimpio = (placa.link_whatsapp || '').replace(/\D/g, '');
                      if (telLimpio) {
                        const msg = encodeURIComponent(`Hola, califiqué con ${estrellasElegidas} estrellas: ${comentarioPrivado}`);
                        window.location.href = `https://wa.me{telLimpio}?text=${msg}`;
                      } else {
                        alert('¡Muchas gracias por tu comentario! Lo tendremos en cuenta.');
                        setMostrarFiltroResena(false);
                        setEstrellasElegidas(0);
                      }
                    }}
                    style={{ padding: '12px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Enviar comentario privado
                  </button>
                </div>
              )}
            </div>
          )}

          {placa.link_instagram && (
            <a
              href={formatearUrl(placa.link_instagram)}
              style={{ display: 'block', padding: '15px', backgroundColor: '#e1306c', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: '700', fontSize: '15px' }}
            >
              📸 Seguinos en Instagram
            </a>
          )}

          {placa.link_whatsapp && (
            <a
              href={placa.link_whatsapp.startsWith('http') ? placa.link_whatsapp : `https://wa.me{placa.link_whatsapp.replace(/\D/g, '')}`}
              style={{ display: 'block', padding: '15px', backgroundColor: '#25d366', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: '700', fontSize: '15px' }}
            >
              💬 Escribinos por WhatsApp
            </a>
          )}

          {placa.link_menu && (
            <a
              href={formatearUrl(placa.link_menu)}
              style={{ display: 'block', padding: '15px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: '700', fontSize: '15px' }}
            >
              📋 Ver Menú / Catálogo
            </a>
          )}

          {tieneMp && !mostrarDatosMp && (
            <button
              type="button"
              onClick={() => setMostrarDatosMp(true)}
              style={{ display: 'block', width: '100%', padding: '15px', backgroundColor: '#009ee3', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
            >
              💸 Transferencia / Alias (Mercado Pago)
            </button>
          )}

          {tieneMp && mostrarDatosMp && (
            <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #7dd3fc', borderRadius: '14px', padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', fontWeight: '800', color: '#0369a1', marginBottom: '6px' }}>
                DATOS PARA TRANSFERIR
              </div>
              {placa.mp_titular && (
                <div style={{ fontSize: '13px', color: '#334155', marginBottom: '8px' }}>
                  <strong>Titular:</strong> {placa.mp_titular}
                </div>
              )}
              {placa.mp_alias && (
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', wordBreak: 'break-all', marginBottom: '6px' }}>
                    {placa.mp_alias}
                  </div>
                  <button
                    type="button"
                    onClick={() => copiarAlPortapapeles(placa.mp_alias, 'alias')}
                    style={{ width: '100%', padding: '10px', backgroundColor: '#009ee3', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    {copiadoTexto === 'alias' ? '✅ ¡Alias copiado!' : '📋 Copiar Alias'}
                  </button>
                </div>
              )}
              {placa.mp_cvu && (
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', wordBreak: 'break-all', marginBottom: '6px' }}>
                    CVU: {placa.mp_cvu}
                  </div>
                  <button
                    type="button"
                    onClick={() => copiarAlPortapapeles(placa.mp_cvu, 'cvu')}
                    style={{ width: '100%', padding: '9px', backgroundColor: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    {copiadoTexto === 'cvu' ? '✅ ¡CVU copiado!' : '📋 Copiar CVU'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div> 
          {placa.url_destino && (
          <a
            href={formatearUrl(placa.url_destino)}
            rel="noopener noreferrer"
            style={{
              display: 'block',
              width: '100%',
              padding: '16px',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '16px',
              textAlign: 'center',
              marginTop: '14px'
            }}
          >
            Continuar ahora →
          </a>
        )}

        <div style={{ marginTop: '28px' }}>
          <a href={'/p/' + codigo + '?edit=true'} style={{ color: '#64748b', fontSize: '13px', textDecoration: 'none' }}>⚙️ Configurar placa</a>
        </div>
      </main>
    );
  }

  if (placa.activada && !autenticado) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '380px', margin: '0 auto', padding: '40px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '32px', marginBottom: '10px' }}>🔒</div>
        <h2 style={{ marginBottom: '6px' }}>Placa Protegida</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
          Ingresá el PIN secreto para editar esta placa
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
            style={{ padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '16px', textAlign: 'center' }}
          />
          <button
            type="submit"
            style={{ padding: '14px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}
          >
            Desbloquear Placa
          </button>
        </form>
        {mensaje && <p style={{ color: 'red', marginTop: '12px', fontSize: '14px' }}>{mensaje}</p>}
      </main>
    );
  }
return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '440px', margin: '0 auto', padding: '28px 20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {placa.activada ? 'Configurar Placa' : 'Activar Nueva Placa'}
      </h2>

      {placa.activada && (
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>TOTAL DE ESCANEOS</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a' }}>{placa.clics || 0}</div>
          {proVigente ? (
            <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600' }}>
              ✅ Plan Pro activo ({diasRestantes} días restantes)
            </div>
          ) : (
            <div style={{ marginTop: '8px' }}>
              <div style={{ fontSize: '12px', color: '#dc2626', marginBottom: '6px' }}>Plan gratuito activo</div>
              <a
                href={`https://wa.me{encodeURIComponent('Hola, quiero renovar TapPlus Pro para la placa ' + codigo)}`}
                style={{ display: 'inline-block', padding: '8px 14px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontSize: '12px', fontWeight: '700' }}
              >
                Renovar TapPlus Pro ($2.500/mes)
              </a>
            </div>
          )}
        </div>
      )}

      <form onSubmit={guardarCambios} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <label style={{ fontWeight: '700', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          Nombre del comercio / negocio (opcional):
          <input
            type="text"
            placeholder="Ej: Cafetería del Centro"
            value={nombreComercio}
            onChange={(e) => setNombreComercio(e.target.value)}
            style={{ padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px' }}
          />
        </label>

        <label style={{ fontWeight: '700', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          ¿Qué querés que abra al acercar el celular?
          <select
            value={tipoDestino}
            onChange={(e) => setTipoDestino(e.target.value)}
            style={{ padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', backgroundColor: '#fff' }}
          >
            <option value="url">Enlace directo (Instagram, Web, WhatsApp, etc.)</option>
            <option value="mercadopago">Transferencia / Alias (Mercado Pago)</option>
            <option value="multi">Multi-enlace (Reseñas + Redes + Cobros)</option>
            <option value="wifi">Red Wi-Fi</option>
          </select>
        </label>

        {tipoDestino === 'url' && (
          <label style={{ fontWeight: '700', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            Pegá tu enlace de destino:
            <input
              type="text"
              required
              placeholder="Ej: https://instagram.com"
              value={urlDestino}
              onChange={(e) => setUrlDestino(e.target.value)}
              style={{ padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px' }}
            />
          </label>
        )}

        {tipoDestino === 'mercadopago' && (
          <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#0369a1' }}>Datos de Mercado Pago</div>
            <input
              type="text"
              placeholder="Alias (ej: mi.comercio.mp)"
              value={mpAlias}
              onChange={(e) => setMpAlias(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="CVU / CBU (22 dígitos)"
              value={mpCvu}
              onChange={(e) => setMpCvu(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="Nombre del titular de la cuenta"
              value={mpTitular}
              onChange={(e) => setMpTitular(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </div>
        )}

        {tipoDestino === 'multi' && (
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>Completá solo los que quieras mostrar:</div>
            <input
              type="text"
              placeholder="Link de Reseñas en Google"
              value={linkGoogle}
              onChange={(e) => setLinkGoogle(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="Link de Instagram"
              value={linkInstagram}
              onChange={(e) => setLinkInstagram(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="WhatsApp (ej: 5492954123456)"
              value={linkWhatsapp}
              onChange={(e) => setLinkWhatsapp(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="Link de Menú / Catálogo"
              value={linkMenu}
              onChange={(e) => setLinkMenu(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <div style={{ fontSize: '12px', color: '#0369a1', fontWeight: '700', marginTop: '4px' }}>Transferencia / Mercado Pago (opcional):</div>
            <input
              type="text"
              placeholder="Alias de Mercado Pago"
              value={mpAlias}
              onChange={(e) => setMpAlias(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="CVU / CBU (opcional)"
              value={mpCvu}
              onChange={(e) => setMpCvu(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              placeholder="Titular de la cuenta (opcional)"
              value={mpTitular}
              onChange={(e) => setMpTitular(e.target.value)}
              style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </div>
        )}

        {tipoDestino === 'wifi' && (
          <>
            <label style={{ fontWeight: '700', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              Nombre de la red Wi-Fi:
              <input
                type="text"
                required
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                style={{ padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px' }}
              />
            </label>
            <label style={{ fontWeight: '700', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              Contraseña del Wi-Fi:
              <input
                type="text"
                required
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                style={{ padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px' }}
              />
            </label>
          </>
        )}

        {!placa.activada && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontWeight: '700', fontSize: '14px' }}>
              Creá tu PIN secreto (o generalo):
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Ej: 1234"
                value={nuevoPin}
                onChange={(e) => setNuevoPin(e.target.value)}
                style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '16px' }}
              />
              <button
                type="button"
                onClick={() => setNuevoPin(String(Math.floor(1000 + Math.random() * 9000)))}
                style={{ padding: '0 14px', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}
              >
                🎲 Generar PIN
              </button>
            </div>
<small style={{ color: '#64748b' }}>Guardalo para poder editar tu placa en el futuro.</small>
          </div>
        )}

        <button
          type="submit"
          style={{ padding: '15px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '16px', cursor: 'pointer', marginTop: '6px' }}
        >
          Guardar y Activar Placa
        </button>
      </form>
      {mensaje && <p style={{ color: 'red', textAlign: 'center', marginTop: '14px', fontSize: '14px' }}>{mensaje}</p>}
    </main>
  );
}

export default function PaginaPlaca() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '40px' }}>Cargando...</div>}>
      <ContenidoPlaca />
    </Suspense>
  );
}

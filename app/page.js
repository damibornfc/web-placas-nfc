'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [codigo, setCodigo] = useState('');
  const [filtroPack, setFiltroPack] = useState('todos');
  const [catalogoActivo, setCatalogoActivo] = useState(null);
  const [cicloPlan, setCicloPlan] = useState('mensual');
  const [faqAbierta, setFaqAbierta] = useState(0);
  const [codigoIa, setCodigoIa] = useState('');
  const [whatsappIa, setWhatsappIa] = useState('');
  const [guardandoIa, setGuardandoIa] = useState(false);
  const router = useRouter();

  const handleConfigurar = (e) => {
    e.preventDefault();
    const limpio = codigo.trim();
    if (limpio) {
      router.push('/p/' + limpio + '?editar=1');
    }
  };

const handleActivarPlanIa = async (e) => {
    e.preventDefault();
    const codLimpio = codigoIa.trim();
    const telLimpio = whatsappIa.trim();
    if (!codLimpio || !telLimpio) {
      alert('Completá tu código de placa/tarjeta y tu WhatsApp para continuar.');
      return;
    }
    setGuardandoIa(true);

    // 1. Verificamos que la placa exista en Supabase
    const { data: placaExistente, error: errorBusqueda } = await supabase
      .from('placas')
      .select('codigo')
      .eq('codigo', codLimpio)
      .single();

    if (errorBusqueda || !placaExistente) {
      setGuardandoIa(false);
      alert('No encontramos una placa con el código "' + codLimpio + '". Verificá los 4 dígitos de tu placa.');
      return;
    }

    // 2. Guardamos el WhatsApp y dejamos pre-activado el Plan IA
    const { error: errorUpdate } = await supabase
      .from('placas')
      .update({
        whatsapp_reportes: telLimpio,
        plan: 'ia',
        ia_activa: true
      })
      .eq('codigo', codLimpio);

    setGuardandoIa(false);

    if (errorUpdate) {
      alert('Hubo un error al guardar tus datos. Intentá de nuevo.');
      return;
    }

    // 3. Redirigimos al link de suscripción de Mercado Pago (reemplazá estas URLs por tus links reales de suscripción)
    const linkMpMensual = 'https://mpago.la/2cT8hgx';
    const linkMpAnual = 'https://mpago.la/24tQm5r';
    const linkMp = cicloPlan === 'mensual' ? linkMpMensual : linkMpAnual;
    
    window.open(linkMp, '_blank', 'noopener,noreferrer');
  };
const packs = [
    {
      categoria: 'local',
      badge: 'Ideal para probar',
      cantidad: '×1',
      titulo: '1 Calco NFC + QR (10 × 10 cm)',
      subtitulo: 'Adhesivo de alta resistencia • Editable con PIN',
      precio: '$15.000',
      unitario: 'Transferencia / Efectivo',
      ganancia: '',
      recupero: 'Pégalo en tu vidriera, caja o mostrador en segundos.',
      botones: [
        { texto: 'Comprar en Mercado Pago ($16.500)', url: 'https://mpago.la/2u7HDYn' }
      ]
    },
    {
      categoria: 'local',
      badge: 'Más elegido por comercios',
      cantidad: '×1',
      titulo: '1 Placa Expositora (10 × 15 cm)',
      subtitulo: 'Con pie de apoyo para mostrador • Editable con PIN',
      precio: '$30.000',
      unitario: 'Transferencia / Efectivo',
      ganancia: '',
      recupero: 'Presencia premium para cajas, recepciones y escritorios.',
      botones: [
       { texto: 'Comprar en Mercado Pago ($35.927)', url: 'https://mpago.la/1J8rVC5' }
      ]
    },
    {
      categoria: 'local',
      badge: 'Con tu marca',
      cantidad: '×1',
      titulo: 'Personalizado con tu Logo (1 u.)',
      subtitulo: 'Calco 10×10 ($20.000) o Placa 10×15 ($40.000)',
      precio: 'Desde $20.000',
      unitario: 'Transf. / Efectivo • Diseño con tu logo',
      ganancia: '',
      recupero: 'Hacemos el diseño con la identidad visual de tu local.',
      botones: [
      { texto: 'Calco Personalizado ($24.956)', url: 'https://mpago.la/1g4EWgC' }, 
       { texto: 'Mercado Pago Placa Pers. ($48.897)', url: 'https://mpago.la/1H6pZxm', secundario: true }
      ]
    },
    {
      categoria: 'local',
      badge: 'Combo Local × 3',
      cantidad: '×3',
      titulo: 'Pack × 3 Unidades (Mismo formato)',
      subtitulo: '3 Calcos ($35.000) o 3 Placas ($75.000)',
      precio: 'Desde $35.000',
      unitario: 'Transf./Efvo ($11.666 c/calco • $25.000 c/placa)',
      ganancia: '',
      recupero: 'Ideal para cubrir caja, vidriera y salón de atención.',
      botones: [
      { texto: 'Mercado Pago 3 Calcos ($39.996)', url: 'https://mpago.la/2pSo1FM' },
       { texto: 'Mercado Pago 3 Placas ($88.809)', url: 'https://mpago.la/1kJNsTX', secundario: true }
      ]
    },
    {
      categoria: 'local',
      badge: 'Pack Marca Propia × 5',
      cantidad: '×5',
      titulo: 'Pack × 5 Personalizados con Logo',
      subtitulo: '5 Calcos ($70.000) o 5 Placas ($135.000)',
      precio: 'Desde $70.000',
      unitario: 'Transf./Efvo ($14.000 c/calco • $27.000 c/placa)',
      ganancia: '',
      recupero: 'Diseño personalizado incluido con el logo de tu negocio.',
      botones: [
     { texto: 'Mercado Pago 5 Calcos Pers. ($81.878)', url: 'https://mpago.la/2USpxrc' },  
       { texto: 'Mercado Pago 5 Placas Pers. ($157.907)', url: 'https://mpago.la/26735vG', secundario: true }
      ]
    },
    {
      categoria: 'revender',
      badge: 'Recomendado para empezar',
      cantidad: '×10',
      titulo: 'Pack Mayorista × 10 Calcos',
      subtitulo: '10 Calcos 10×10 cm con NFC + QR editable',
      precio: '$70.000',
      unitario: 'Transf. / Efectivo ($7.000 c/u)',
      ganancia: 'Ganás $80.000 por venta + 20% a 30% mensual por membresías',
      recupero: 'Recuperás tu inversión con 5 ventas y sumás ingresos recurrentes.',
      botones: [
        { texto: 'Mercado Pago 10 Calcos ($86.853)', url: 'https://mpago.la/1cT9zGe' }
      ]
    },
    {
      categoria: 'revender',
      badge: 'Alta rentabilidad',
      cantidad: '×10',
      titulo: 'Pack Mayorista × 10 Placas',
      subtitulo: '10 Placas Expositoras 10×15 cm con NFC + QR',
      precio: '$150.000',
      unitario: 'Transf. / Efectivo ($15.000 c/u)',
      ganancia: 'Ganás $150.000 por venta + 20% a 30% mensual por membresías',
      recupero: 'Recuperás tu inversión con 5 ventas y ganás comisiones todos los meses.',
      botones: [
      { texto: 'Mercado Pago 10 Placas ($185.677)', url: 'https://mpago.la/2rMyGdj' } 
      ]
    },
    {
      categoria: 'revender',
      badge: 'Mayor margen',
      cantidad: '×30',
      titulo: 'Pack Mayorista × 30 Unidades',
      subtitulo: '30 Calcos ($150.000) o 30 Placas ($345.000)',
      precio: 'Desde $150.000',
      unitario: 'Transf./Efvo ($5.000 c/calco • $11.500 c/placa)',
      ganancia: 'Hasta $555.000 por venta + 20% a 30% mensual por membresías',
      recupero: 'Armá tu cartera de comercios con ingresos fijos recurrentes.',
      botones: [
       { texto: 'Mercado Pago 30 Calcos ($183.648)', url: 'https://mpago.la/1KcR5BZ' },
       { texto: 'Mercado Pago 30 Placas ($381.164)', url: 'https://mpago.la/1NTiZzK', secundario: true }
      ]
    },
    {
      categoria: 'revender',
      badge: 'Distribuidor • Menor costo',
      cantidad: '×100',
      titulo: 'Pack Distribuidor × 100 Unidades',
      subtitulo: '100 Calcos ($400.000) o 100 Placas ($950.000)',
      precio: 'Desde $400.000',
      unitario: 'Transf./Efvo ($4.000 c/calco • $9.500 c/placa)',
      ganancia: 'Hasta $2.050.000 por venta + 20% a 30% mensual por membresías',
      recupero: 'Máximo margen mayorista y renta mensual por tu red de locales.',
      botones: [
       { texto: 'Mercado Pago 100 Calcos ($481.973)', url: 'https://mpago.la/24EkRzm' },
       { texto: 'Mercado Pago 100 Placas ($1.140.507)', url: 'https://mpago.la/25Ezb2J', secundario: true }
      ]
    },
    {
      categoria: 'mesas',
      badge: 'Gastronomía • 6 × 9 cm',
      cantidad: '×10',
      titulo: 'Pack 10 Mesas • Mini Acrílico Menú',
      subtitulo: 'Portarretratos acrílico 6×9 cm + NFC + QR',
      precio: '$130.000',
      unitario: 'Transf. / Efectivo ($13.000 c/mesa)',
      ganancia: '',
      recupero: 'Compacto para mesas de bares, cafés y restaurantes.',
      botones: [
       { texto: 'Comprar en Mercado Pago ($152.941)', url: 'https://mpago.la/2fmyYcw' }
      ]
    },
    {
      categoria: 'mesas',
      badge: 'Gastronomía • 6 × 9 cm',
      cantidad: '×25',
      titulo: 'Pack 25 Mesas • Mini Acrílico Menú',
      subtitulo: 'Portarretratos acrílico 6×9 cm + NFC + QR',
      precio: '$290.000',
      unitario: 'Transf. / Efectivo ($11.600 c/mesa)',
      ganancia: '',
      recupero: 'Actualizá precios de tu carta online sin reimprimir.',
      botones: [
       { texto: 'Mercado Pago 25 Mini Acrílicos ($347.749)', url: 'https://mpago.la/2jZGKws' }
      ]
    },
    {
      categoria: 'mesas',
      badge: 'Gastronomía • 6 × 9 cm',
      cantidad: '×50',
      titulo: 'Pack 50 Mesas • Mini Acrílico Menú',
      subtitulo: 'Portarretratos acrílico 6×9 cm con logo + NFC + QR',
      precio: '$525.000',
      unitario: 'Transf. / Efectivo ($10.500 c/mesa)',
      ganancia: '',
      recupero: 'Equipá todo tu salón con diseño personalizado.',
      botones: [
       { texto: 'Mercado Pago 50 Mini Acrílicos ($629.546)', url: 'https://mpago.la/248hx3v' }
      ]
    },
  {
      categoria: 'tarjetas',
      badge: 'Impresión 300g • 8 × 5 cm',
      cantidad: '×100',
      titulo: 'Pack 100 Tarjetas Personales con QR',
      subtitulo: 'Diseño con tu logo • Papel ilustración 300g • QR editable con PIN',
      precio: '$40.000',
      unitario: 'Transf. / Efectivo ($400 c/u)',
      ganancia: '',
      recupero: 'Cambiá el destino del QR (WhatsApp, IG, Reseñas) sin reimprimir.',
      botones: [
       { texto: 'Comprar en Mercado Pago ($47.600)', url: 'https://mpago.la/1oqB8Vu' }
      ]
    },
    {
      categoria: 'tarjetas',
      badge: 'Más elegido • 8 × 5 cm',
      cantidad: '×250',
      titulo: 'Pack 250 Tarjetas Personales con QR',
      subtitulo: 'Diseño con tu logo • Papel ilustración 300g • QR editable con PIN',
      precio: '$85.000',
      unitario: 'Transf. / Efectivo ($340 c/u)',
      ganancia: '',
      recupero: 'Ideal para comercios, profesionales y equipos de venta.',
      botones: [
       { texto: 'Comprar en Mercado Pago ($101.150)', url: 'https://mpago.la/2w6n1eZ' }
      ]
    },
    {
      categoria: 'tarjetas',
      badge: 'Mayor ahorro • 8 × 5 cm',
      cantidad: '×500',
      titulo: 'Pack 500 Tarjetas Personales con QR',
      subtitulo: 'Diseño con tu logo • Papel ilustración 300g • QR editable con PIN',
      precio: '$150.000',
      unitario: 'Transf. / Efectivo ($300 c/u)',
      ganancia: '',
      recupero: 'Máximo rendimiento con estadísticas de escaneo incluidas.',
      botones: [
       { texto: 'Comprar en Mercado Pago ($178.500)', url: 'https://mpago.la/21RfL8k' }
      ]
    }
  ];
 const packsFiltrados = filtroPack === 'todos' ? packs : packs.filter((p) => p.categoria === filtroPack);

 const modelosCalco = [
    { nombre: 'Reseñas de Google • Mod. 1', imagen: '/calco reseña.jpeg' },
    { nombre: 'Reseñas de Google • Mod. 2', imagen: '/WhatsApp Image calco reseña 2 026-11-15 at 22.40.34.jpeg' },
    { nombre: 'Reseñas de Google • Mod. 3', imagen: '/WhatsApp Image calco reseña 3 2026-11-15 at 22.40.34.jpeg' },
    { nombre: 'Instagram • Mod. 1', imagen: '/calco instagran 1.jpeg' },
    { nombre: 'Instagram • Mod. 2', imagen: '/WhatsApp Image calco instagran 2 2026-11-15 at 22.40.33.jpeg' },
    { nombre: 'WhatsApp Directo • Mod. 1', imagen: '/WhatsApp Image wasap 2026-11-15 at 22.40.33.jpeg' },
    { nombre: 'WhatsApp Directo • Mod. 2', imagen: '/WhatsApp Image calco wasap2026-11-15 at 22.40.34.jpeg' },
    { nombre: 'Tienda Online', imagen: '/calco teinda online.jpeg' },
    { nombre: 'TikTok', imagen: '/WhatsApp Image tik tok2026-11-15 at 22.40.33 (1).jpeg' },
    { nombre: 'Menú Digital', imagen: '/WhatsApp Image calco menu digital 2026-11-15 at 22.40.33.jpeg' },
  ];
const modelosPlaca = [
   { nombre: 'Reseñas de Google • Mod. 1', imagen: '/WhatsApp Image placas resseña 2026-11-16 at 10.44.52.jpeg' },
    { nombre: 'Reseñas de Google • Mod. 2', imagen: '/WhatsApp Image placas reseñas 2 2026-11-16 at 10.44.52.jpeg' },
    { nombre: 'Reseñas de Google • Mod. 3', imagen: '/WhatsApp Image placas reseñas 3 2026-11-16 at 10.44.52.jpeg' },
    { nombre: 'Instagram • Mod. 1', imagen: '/instagran tarjeta 1.jpeg' },
    { nombre: 'Instagram • Mod. 2', imagen: '/WhatsApp Image placas instagran 2 2026-11-16 at 10.44.54.jpeg' },
    { nombre: 'WhatsApp Directo • Mod. 1', imagen: '/WhatsApp Image placa wasap 2026-11-16 at 10.44.52.jpeg' },
    { nombre: 'WhatsApp Directo • Mod. 2', imagen: '/WhatsApp Image placas wasap 22026-11-16 at 10.44.54.jpeg' },
   
    { nombre: 'Tienda Online • Mod. 2', imagen: '/tienda web tarjeta.jpeg' },
    { nombre: 'Wi-Fi • Mod. 1', imagen: '/wifi tarjeta 1.jpeg' },
    { nombre: 'Wi-Fi • Mod. 2', imagen: '/wifi tarjeta 2.jpeg' },
    { nombre: 'Menú Digital', imagen: '/WhatsApp Image placa menu 2026-11-16 at 10.44.52.jpeg' },
  ];

  const modelosMenu = [
    { nombre: 'Menú Mesa • Mod. 1', imagen: '/6x9 tarjeta menu 1.jpeg' },
    { nombre: 'Menú Mesa • Mod. 2', imagen: '/6x9 tarjeta menu 2.jpeg' },
    { nombre: 'Menú Mesa • Mod. 3', imagen: '/6x9 tarjeta menu 3.jpeg' },
    { nombre: 'Menú Mesa • Mod. 4', imagen: '/6x9 tarjeta menu 4.jpeg' },
    { nombre: 'Menú Mesa • Mod. 5', imagen: '/6x9 tarjeta menu 5.jpeg' },
  ];
  const listaFotos = catalogoActivo === 'calco' ? modelosCalco : catalogoActivo === 'placa' ? modelosPlaca : modelosMenu;
  const faqs = [
    {
      pregunta: '¿Tengo que pagar algún abono mensual obligatorio?',
      respuesta: 'No. Tu placa o calco TapPlus funciona de por vida con un único pago, permitiéndote editar tu enlace con tu PIN todas las veces que quieras. Además, si querés estadísticas de escaneos, multi-enlaces o garantía de reposición, podés sumar de forma 100% opcional los planes TapPlus Pro o Full Care.'
    },
    {
      pregunta: '¿Funciona con cualquier celular sin descargar aplicaciones?',
      respuesta: 'Sí. Es compatible con iPhone y Android. Los teléfonos con NFC abren tu enlace con solo acercar la placa, y cualquier otro celular puede escanear el código QR impreso con su cámara, sin instalar apps.'
    },
    {
      pregunta: '¿Puedo cambiar el enlace de destino más adelante?',
      respuesta: 'Sí, las veces que necesites. Ingresás el código de tu placa en nuestra web, ponés tu PIN personal de 4 dígitos y actualizás el link al instante (por ejemplo, pasar de Reseñas de Google a Instagram o a tu Menú Digital).'
    },
    {
      pregunta: '¿Hacen diseños personalizados con el logo de mi negocio?',
      respuesta: 'Sí. Podés elegir nuestros modelos listos para entregar o pedir tus calcos, placas expositoras y mini acrílicos de mesa personalizados con el logo y los colores de tu marca.'
    },
    {
      pregunta: '¿Hacen envíos a todo el país?',
      respuesta: 'Sí, despachamos a toda la Argentina por correo y transporte con seguimiento online.'
    },
   {
      pregunta: '¿Qué incluyen las membresías opcionales TapPlus Pro, Full Care e IA?',
      respuesta: 'El plan Pro suma pantalla multi-enlace (Mini Bio con botones a Google, Instagram, WhatsApp, Menú y Wi-Fi), contador de toques/escaneos y filtro inteligente de reseñas. El plan Full Care agrega cobertura ante roturas o extravío con reposición física y envío gratis. Por último, TapPlus IA incluye todo lo anterior más respuestas automáticas 24/7 en Google Reseñas con inteligencia artificial y un reporte mensual automático de métricas por WhatsApp.'
    },
    {
      pregunta: '¿Qué beneficios tengo si compro packs mayoristas para revender?',
      respuesta: 'Además de ganar más del 100% revendiendo las placas y calcos, accedés al Programa de Socios TapPlus: cobrás una comisión mensual recurrente por cada comercio tuyo que active una membresía: 15% en TapPlus Pro ($2.500/mes), 20% en Full Care ($6.000/mes) y 30% en TapPlus IA ($12.000/mes), o un 25% directo si contratan cualquier plan anual.'
    }
  ];

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.pregunta,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.respuesta
      }
    }))
  };
return (
    <div style={{ minHeight: '100vh', backgroundColor: '#090d16', color: '#ffffff', fontFamily: 'system-ui, sans-serif' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }} />

      <header style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #1e293b', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#090d16', border: '1.5px solid #38bdf8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="10" viewBox="0 0 24 12" fill="none">
              <path d="M4 9C8.5 5 15.5 5 20 9" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M7.5 11C10.2 8.8 13.8 8.8 16.5 11" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: '8px', fontWeight: '900', color: '#ffffff' }}>TapPlus</span>
          </div>
          <div style={{ fontSize: '23px', fontWeight: '900', color: '#ffffff' }}>
            Tap<span style={{ color: '#38bdf8' }}>Plus</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a href="#packs" style={{ backgroundColor: '#38bdf8', color: '#090d16', padding: '8px 14px', borderRadius: '20px', fontWeight: '800', fontSize: '13px', textDecoration: 'none' }}>
            Packs
          </a>
          <a href="#membresias" style={{ backgroundColor: '#1e293b', color: '#38bdf8', border: '1px solid #38bdf8', padding: '8px 14px', borderRadius: '20px', fontWeight: '800', fontSize: '13px', textDecoration: 'none' }}>
            Membresías
          </a>
          <a href="#configurar" style={{ backgroundColor: '#1e293b', color: '#ffffff', border: '1px solid #334155', padding: '8px 14px', borderRadius: '20px', fontWeight: '700', fontSize: '13px', textDecoration: 'none' }}>
            Configurar
          </a>
        </div>
      </header>

      <main style={{ maxWidth: '1040px', margin: '0 auto', padding: '44px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{ display: 'inline-block', backgroundColor: '#0f172a', border: '1px solid #38bdf8', color: '#38bdf8', fontSize: '12px', fontWeight: '800', padding: '6px 14px', borderRadius: '20px', marginBottom: '18px' }}>
            PLACAS Y TARJETAS NFC + QR PARA RESEÑAS DE GOOGLE • ARGENTINA
          </span>
          <h1 style={{ fontSize: '40px', fontWeight: '900', lineHeight: '1.15', marginBottom: '18px', color: '#ffffff' }}>
            Más reseñas y seguidores <br />
            <span style={{ color: '#38bdf8' }}>con un simple toque.</span>
          </h1>
          <p style={{ fontSize: '17px', color: '#cbd5e1', maxWidth: '660px', margin: '0 auto 30px', lineHeight: '1.5' }}>
            Apoyan el celular y califican en Google, siguen tu Instagram, abren tu WhatsApp, TikTok o Menú Digital. Pago único editable con PIN de por vida o planes Pro opcionales.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <a href="#packs" style={{ backgroundColor: '#38bdf8', color: '#090d16', padding: '14px 26px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none' }}>
              Ver Packs y Precios
            </a>
            <a href="https://mercadopago.com.ar" target="_blank" rel="noopener noreferrer" style={{ backgroundColor: '#ffffff', color: '#090d16', padding: '14px 22px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none' }}>
              Mercado Pago
            </a>
            <a href="https://wa.me/5492954535676" target="_blank" rel="noopener noreferrer" style={{ backgroundColor: '#25d366', color: '#090d16', padding: '14px 22px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none' }}>
              WhatsApp
            </a>
            <a href="https://instagram.com/tapplusar" target="_blank" rel="noopener noreferrer" style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', color: '#ffffff', padding: '14px 22px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none' }}>
              @tapplusar
            </a>
          </div>
        </div>
{/* SECCIÓN CÓMO FUNCIONA EN 3 PASOS */}
        <section style={{ marginBottom: '64px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '900', textAlign: 'center', marginBottom: '10px', color: '#ffffff' }}>
            ¿Cómo funciona en 3 simples pasos?
          </h2>
          <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '15px', marginBottom: '28px' }}>
            Sin aplicaciones ni configuraciones complicadas para tus clientes
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            {[
              {
                paso: 'PASO 1',
                titulo: 'Elegís tu formato y diseño',
                desc: 'Seleccionás calcos, placas de mostrador, mini acrílicos o tarjetas, estándar o con el logo de tu negocio.'
              },
              {
                paso: 'PASO 2',
                titulo: 'Lo vinculamos a tus enlaces',
                desc: 'Configuramos tu link de Reseñas en Google, Instagram, WhatsApp, Mercado Pago o Menú Digital (editable con PIN).'
              },
              {
                paso: 'PASO 3',
                titulo: 'Apoyan el celu y listo',
                desc: 'Tus clientes acercan su teléfono con NFC o escanean el QR y entran directo en 1 segundo, sin bajar ninguna app.'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#111827',
                  border: '1px solid #1e293b',
                  borderRadius: '14px',
                  padding: '22px'
                }}
              >
                <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', marginBottom: '8px', letterSpacing: '1px' }}>
                  {item.paso}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                  {item.titulo}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.5' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section style={{ marginBottom: '64px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '900', textAlign: 'center', marginBottom: '24px', color: '#ffffff' }}>
            Nuestros Formatos y Diseños
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '20px' }}>
           <div onClick={() => setCatalogoActivo(catalogoActivo === 'calco' ? null : 'calco')} style={{ backgroundColor: '#111827', border: '2px solid #38bdf8', borderRadius: '18px', padding: '24px', cursor: 'pointer' }}>
            <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', marginBottom: '8px' }}>
              10 × 10 CM • ADHESIVO ({catalogoActivo === 'calco' ? 'OCULTAR FOTOS' : 'VER FOTOS'})
            </div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', color: '#ffffff' }}>Calco NFC + QR</h3>
            <p style={{ color: '#cbd5e1', fontSize: '14px' }}>
              Vinilo laminado para vidrieras y mostradores. Desde $10.000 c/u o $3.500 en pack mayorista.
            </p>
          </div>

          <div onClick={() => setCatalogoActivo(catalogoActivo === 'placa' ? null : 'placa')} style={{ backgroundColor: '#111827', border: '2px solid #10b981', borderRadius: '18px', padding: '24px', cursor: 'pointer' }}>
            <div style={{ color: '#10b981', fontSize: '12px', fontWeight: '800', marginBottom: '8px' }}>
              10 × 15 CM • CON PIE ({catalogoActivo === 'placa' ? 'OCULTAR FOTOS' : 'VER FOTOS'})
            </div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', color: '#ffffff' }}>Placa Expositora Mostrador</h3>
            <p style={{ color: '#cbd5e1', fontSize: '14px' }}>
              Expositor vertical con pie de apoyo. Desde $25.000 c/u o $8.500 en pack mayorista.
            </p>
          </div>

          <div onClick={() => setCatalogoActivo(catalogoActivo === 'menu' ? null : 'menu')} style={{ backgroundColor: '#111827', border: '2px solid #f59e0b', borderRadius: '18px', padding: '24px', cursor: 'pointer' }}>
            <div style={{ color: '#f59e0b', fontSize: '12px', fontWeight: '800', marginBottom: '8px' }}>
              6 × 9 CM • ACRÍLICO MESA ({catalogoActivo === 'menu' ? 'OCULTAR FOTOS' : 'VER FOTOS'})
            </div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', color: '#ffffff' }}>Mini Acrílico Menú Mesas</h3>
            <p style={{ color: '#cbd5e1', fontSize: '14px' }}>
              Portarretratos acrílico 6×9 cm con tu logo y QR/NFC a tu carta digital. Packs de 10, 25 y 50 mesas.
            </p>
          </div>
            
          </div>

          {catalogoActivo && (
            <div style={{ backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '18px', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#38bdf8' }}>
                {catalogoActivo === 'calco' ? 'Modelos Calcos 10 × 10 cm' : catalogoActivo === 'placa' ? 'Modelos Placas 10 × 15 cm' : 'Modelos Menú Mesa 6 × 9 cm'}
                </h4>
                <button onClick={() => setCatalogoActivo(null)} style={{ backgroundColor: '#1e293b', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                  Cerrar
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
                {listaFotos.map((item) => (
                  <div key={item.nombre} style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '14px', padding: '14px' }}>
                    <img src={encodeURI(item.imagen)} alt={item.nombre} style={{ width: '100%', height: '210px', objectFit: 'contain', backgroundColor: '#ffffff', borderRadius: '10px', marginBottom: '10px' }} />
                    <div style={{ fontWeight: '800', fontSize: '14px', marginBottom: '10px', color: '#ffffff' }}>
                      {item.nombre}
                    </div>
                    <a href="https://wa.me/5492954535676" target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', backgroundColor: '#38bdf8', color: '#090d16', padding: '9px', borderRadius: '8px', fontWeight: '800', textDecoration: 'none', fontSize: '13px' }}>
                      Pedir este modelo
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>  
<section id="packs" style={{ marginBottom: '64px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '900', textAlign: 'center', marginBottom: '8px', color: '#ffffff' }}>
            Elegí tu Pack TapPlus
          </h2>
          <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: '24px', fontSize: '15px' }}>
            Cuantas más unidades llevás, menor es el costo unitario y mayor tu margen de ganancia.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginBottom: '30px' }}>
            {[
              { id: 'todos', label: 'Todos los packs' },
              { id: 'revender', label: 'Para Revender (Mayorista)' },
              { id: 'local', label: 'Para mi Local / Personalizados' },
              { id: 'mesas', label: 'Menú Mesas 6×9 cm' },
              { id: 'tarjetas', label: 'Tarjetas Personales QR' }
            ].map((tab) => (
              <button key={tab.id} onClick={() => setFiltroPack(tab.id)} style={{ backgroundColor: filtroPack === tab.id ? '#38bdf8' : '#111827', color: filtroPack === tab.id ? '#090d16' : '#ffffff', border: '1px solid #334155', padding: '10px 18px', borderRadius: '24px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '20px' }}>
            {packsFiltrados.map((p) => (
              <div key={p.titulo} style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '20px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ backgroundColor: '#1e293b', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#38bdf8', textTransform: 'uppercase' }}>{p.badge}</span>
                    <span style={{ fontSize: '22px', fontWeight: '900', color: '#ffffff' }}>{p.cantidad}</span>
                  </div>
                  <div style={{ padding: '22px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>{p.titulo}</h3>
                    <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>{p.subtitulo}</p>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '14px' }}>
                      <span style={{ fontSize: '32px', fontWeight: '900', color: '#38bdf8' }}>{p.precio}</span>
                      <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: '700' }}>{p.unitario}</span>
                    </div>
                    {p.ganancia && (
                      <div style={{ backgroundColor: '#052e16', border: '1px solid #166534', color: '#4ade80', padding: '8px 12px', borderRadius: '10px', fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>
                        💰 {p.ganancia}
                      </div>
                    )}
                    <p style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: '1.4' }}>✓ {p.recupero}</p>
                  </div>
                </div>
              <div style={{ padding: '0 22px 22px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {p.botones.map((btn) => (
                    <a
                      key={btn.url}
                      href={btn.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        backgroundColor: btn.secundario ? '#1e293b' : '#38bdf8',
                        color: btn.secundario ? '#38bdf8' : '#090d16',
                        border: btn.secundario ? '1px solid #38bdf8' : 'none',
                        padding: '12px',
                        borderRadius: '12px',
                        fontWeight: '800',
                        textDecoration: 'none',
                        fontSize: '14px'
                      }}
                    >
                      {btn.texto}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

    <section id="membresias" style={{ marginBottom: '64px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '900', textAlign: 'center', marginBottom: '8px', color: '#ffffff' }}>
            Planes y Membresías Opcionales
          </h2>
          <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: '22px', fontSize: '15px' }}>
            Tu placa funciona de por vida sin abonos. Si querés estadísticas, multi-enlaces o seguro contra roturas, elegí un plan opcional.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '28px' }}>
            <button onClick={() => setCicloPlan('mensual')} style={{ backgroundColor: cicloPlan === 'mensual' ? '#38bdf8' : '#111827', color: cicloPlan === 'mensual' ? '#090d16' : '#ffffff', border: '1px solid #334155', padding: '10px 20px', borderRadius: '24px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>
              Pago Mensual
            </button>
            <button onClick={() => setCicloPlan('anual')} style={{ backgroundColor: cicloPlan === 'anual' ? '#38bdf8' : '#111827', color: cicloPlan === 'anual' ? '#090d16' : '#ffffff', border: '1px solid #38bdf8', padding: '10px 20px', borderRadius: '24px', fontWeight: '800', cursor: 'pointer', fontSize: '14px' }}>
              Pago Anual (2 meses gratis)
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '20px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Incluido de serie</span>
                <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: '6px 0' }}>TapPlus Free</h3>
                <div style={{ fontSize: '34px', fontWeight: '900', color: '#ffffff', marginBottom: '16px' }}>
                  $0 <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>/ de por vida</span>
                </div>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>✓ 1 enlace directo editable con PIN</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>✓ Cambios ilimitados sin vencimiento</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '20px' }}>✓ Compatible con NFC y código QR</p>
              </div>
              <a href="#packs" style={{ display: 'block', textAlign: 'center', backgroundColor: '#1e293b', color: '#ffffff', padding: '12px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none', fontSize: '14px' }}>
                Incluido con tu placa
              </a>
            </div>

            <div style={{ backgroundColor: '#111827', border: '2px solid #38bdf8', borderRadius: '20px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#38bdf8', textTransform: 'uppercase' }}>Más elegido • 1er mes gratis</span>
                <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: '6px 0' }}>TapPlus Pro</h3>
                <div style={{ fontSize: '34px', fontWeight: '900', color: '#38bdf8', marginBottom: '16px' }}>
                  {cicloPlan === 'mensual' ? '$2.500' : '$25.000'} <span style={{ fontSize: '14px', color: '#cbd5e1', fontWeight: '600' }}>{cicloPlan === 'mensual' ? '/ mes' : '/ año'}</span>
                </div>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '10px' }}>✓ Pantalla Multi-enlace (Google, IG, WhatsApp, Menú, Wi-Fi)</p>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '10px' }}>✓ Estadísticas de toques NFC y escaneos QR</p>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '10px' }}>✓ Filtro inteligente de reseñas (4-5★ a Google)</p>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '20px' }}>✓ 30% OFF en reposición de placas</p>
              </div>
              <a
              href={cicloPlan === 'mensual' ? 'https://mpago.la/2VF5bHy' : 'https://mpago.la/1o49CC2'}
                target="_blank" rel="noopener noreferrer"
                
                style={{ display: 'block', textAlign: 'center', backgroundColor: '#38bdf8', color: '#090d16', padding: '12px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none', fontSize: '14px' }}
              >
                Activar Plan Pro
              </a>
                  <p style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', marginTop: '10px', lineHeight: '1.4' }}>
  ¿Desde el celular? Si te abre el inicio de la app, mantén presionado el botón y elige <b>"Abrir en una pestaña nueva"</b>.
</p>
            </div>

            <div style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '20px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#4ade80', textTransform: 'uppercase' }}>Protección Total</span>
                <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: '6px 0' }}>TapPlus Full Care</h3>
                <div style={{ fontSize: '34px', fontWeight: '900', color: '#ffffff', marginBottom: '16px' }}>
                  {cicloPlan === 'mensual' ? '$6.000' : '$60.000'} <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>{cicloPlan === 'mensual' ? '/ mes' : '/ año'}</span>
                </div>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>✓ Todo lo incluido en TapPlus Pro</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>✓ Seguro contra rotura o extravío (hasta 2 reposiciones/año)</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '10px' }}>✓ Envío gratis a todo el país (desde 3er mes o día 1 en plan anual)</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '20px' }}>✓ Soporte prioritario por WhatsApp</p>
              </div>
              <a
              href={cicloPlan === 'mensual' ? 'https://mpago.la/2btdwWr' : 'https://mpago.la/2N7kYyE'}
                target="_blank" rel="noopener noreferrer"
               
                style={{ display: 'block', textAlign: 'center', backgroundColor: '#1e293b', border: '1px solid #38bdf8', color: '#ffffff', padding: '12px', borderRadius: '12px', fontWeight: '800', textDecoration: 'none', fontSize: '14px' }}
              >
                Activar Full Care
              </a>
                  <p style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', marginTop: '10px', lineHeight: '1.4' }}>
  ¿Desde el celular? Si te abre el inicio de la app, mantén presionado el botón y elige <b>"Abrir en una pestaña nueva"</b>.
</p>
            </div>
    <div style={{ backgroundColor: '#111827', border: '2px solid #a855f7', borderRadius: '20px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#c084fc', textTransform: 'uppercase' }}>Piloto Automático • Tope de Gama</span>
                <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#ffffff', margin: '6px 0' }}>TapPlus IA</h3>
                <div style={{ fontSize: '34px', fontWeight: '900', color: '#c084fc', marginBottom: '16px' }}>
                  {cicloPlan === 'mensual' ? '$12.000' : '$120.000'} <span style={{ fontSize: '14px', color: '#cbd5e1', fontWeight: '600' }}>{cicloPlan === 'mensual' ? '/ mes' : '/ año'}</span>
                </div>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '10px' }}>✓ Respuestas automáticas con IA en Google Reseñas 24/7</p>
                <p style={{ fontSize: '14px', color: '#ffffff', marginBottom: '10px' }}>✓ Reporte mensual automático por WhatsApp con tus métricas</p>
                <p style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '20px' }}>✓ Todo lo incluido en TapPlus Pro y Full Care</p>
              </div>

              <form onSubmit={handleActivarPlanIa} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <input
                  type="text"
                  required
                  placeholder="Tu código (ej: 0001 o T0001)"
                  value={codigoIa}
                  onChange={(e) => setCodigoIa(e.target.value)}
                  style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #334155', backgroundColor: '#090d16', color: '#ffffff', fontSize: '13px', fontWeight: '700' }}
                />
                <input
                  type="tel"
                  required
                  placeholder="Tu WhatsApp (ej: 2954...)"
                  value={whatsappIa}
                  onChange={(e) => setWhatsappIa(e.target.value)}
                  style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #334155', backgroundColor: '#090d16', color: '#ffffff', fontSize: '13px', fontWeight: '700' }}
                />
                <button
                  type="submit"
                  disabled={guardandoIa}
                  style={{ display: 'block', width: '100%', textAlign: 'center', backgroundColor: '#a855f7', color: '#ffffff', padding: '12px', borderRadius: '12px', fontWeight: '800', border: 'none', cursor: 'pointer', fontSize: '14px', marginTop: '4px' }}
                >
                  {guardandoIa ? 'Guardando datos...' : 'Activar Plan IA'}
                </button>
              </form>
              <p style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', marginTop: '10px', lineHeight: '1.4' }}>
                Guardamos tu WhatsApp automáticamente para enviarte el reporte mensual.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" style={{ marginBottom: '64px', maxWidth: '800px', margin: '0 auto 64px' }}>
          <h2 style={{ fontSize: '30px', fontWeight: '900', textAlign: 'center', marginBottom: '24px', color: '#ffffff' }}>
            Preguntas Frecuentes
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqs.map((item, idx) => (
              <div key={item.pregunta} onClick={() => setFaqAbierta(faqAbierta === idx ? -1 : idx)} style={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '14px', padding: '18px 22px', cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '800', fontSize: '16px', color: '#ffffff' }}>
                  <span>{item.pregunta}</span>
                  <span style={{ color: '#38bdf8', fontSize: '20px' }}>{faqAbierta === idx ? '−' : '+'}</span>
                </div>
                {faqAbierta === idx && (
                  <p style={{ marginTop: '12px', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.5' }}>
                    {item.respuesta}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section id="configurar" style={{ backgroundColor: '#111827', border: '1px solid #38bdf8', borderRadius: '20px', padding: '32px', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
          <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', color: '#ffffff' }}>
            ¿Ya tenés tu placa TapPlus?
          </h3>
          <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '20px' }}>
            Ingresá el número impreso en tu calco o placa para activarla o cambiar su enlace de destino.
          </p>
          <form onSubmit={handleConfigurar} style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <input type="text" placeholder="Ej: 0001" value={codigo} onChange={(e) => setCodigo(e.target.value)} style={{ padding: '12px 16px', borderRadius: '10px', border: '1px solid #334155', backgroundColor: '#090d16', color: '#ffffff', fontSize: '16px', width: '160px', textAlign: 'center', fontWeight: '700' }} />
            <button type="submit" style={{ backgroundColor: '#38bdf8', color: '#090d16', padding: '12px 22px', borderRadius: '10px', fontWeight: '800', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
              Configurar
            </button>
          </form>
        </section>
           {/* SECCIÓN TESTIMONIOS */}
        <section style={{ maxWidth: '1100px', margin: '64px auto 32px', padding: '0 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#f8fafc', marginBottom: '10px' }}>
              Lo que dicen los comercios que ya usan TapPlus
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '15px' }}>
              Negocios reales potenciando sus reseñas y ventas todos los días
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {[
              {
                nombre: 'Martín G.',
                local: 'Barbería & Peluquería • Santa Rosa',
                texto: 'Pusimos la placa en el mostrador y en la primera semana sumamos más de 15 reseñas en Google. Los clientes apoyan el celular y entran directo.'
              },
              {
                nombre: 'Lucía R.',
                local: 'Centro de Estética',
                texto: 'Súper práctico poder cambiar el link cuando hacemos alguna promo en Instagram sin tener que volver a imprimir nada.'
              },
              {
                nombre: 'Carlos M.',
                local: 'Cafetería & Restó',
                texto: 'Usamos los mini acrílicos en las mesas para el menú y el Wi-Fi. Quedan re prolijos y nos agilizó un montón la atención.'
              },
              {
                nombre: 'Valeria S.',
                local: 'Farmacia & Perfumería',
                texto: 'Excelente calidad del acrílico y muy buena atención para configurar el link directo a las estrellas de Google.'
              },
              {
                nombre: 'Diego P.',
                local: 'Taller & Servicio Técnico',
                texto: 'Con las tarjetas personales con QR y NFC los clientes nos agendan al toque y nos recomiendan mucho más.'
              },
              {
                nombre: 'Sofía T.',
                local: 'Indumentaria & Showroom',
                texto: 'Lo tenemos al lado de la caja para que nos sigan en Instagram y paguen rápido. Muy conforme con el resultado.'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '14px',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px'
                }}
              >
                <div>
                  <div style={{ color: '#facc15', fontSize: '16px', marginBottom: '10px', letterSpacing: '2px' }}>
                    ★★★★★
                  </div>
                  <p style={{ color: '#e2e8f0', fontSize: '14px', lineHeight: '1.6', fontStyle: 'italic' }}>
                    "{item.texto}"
                  </p>
                </div>
                <div style={{ borderTop: '1px solid #334155', paddingTop: '12px' }}>
                  <div style={{ color: '#f8fafc', fontWeight: '700', fontSize: '14px' }}>{item.nombre}</div>
                  <div style={{ color: '#94a3b8', fontSize: '12px' }}>{item.local}</div>
                </div>
              </div>
            ))}
          </div>
        </section>     
      </main>

      <a href="https://wa.me/5492954535676" target="_blank" rel="noopener noreferrer" style={{ position: 'fixed', bottom: '20px', right: '20px', backgroundColor: '#25d366', color: '#090d16', padding: '12px 18px', borderRadius: '30px', fontWeight: '900', textDecoration: 'none', boxShadow: '0 6px 20px rgba(0,0,0,0.4)', zIndex: 60, fontSize: '14px' }}>
        💬 WhatsApp
      </a>

      
     <footer style={{ textAlign: 'center', padding: '32px 20px', color: '#94a3b8', fontSize: '13px', borderTop: '1px solid #1e293b', marginTop: '48px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center', marginBottom: '16px' }}>
          <a href="https://wa.me/5492954535676" target="_blank" rel="noopener noreferrer" style={{ color: '#cbd5e1', textDecoration: 'underline', fontWeight: '700' }}>
            Botón de Arrepentimiento
          </a>
          <span>•</span>
          <a href="https://wa.me/5492954535676" target="_blank" rel="noopener noreferrer" style={{ color: '#cbd5e1', textDecoration: 'underline', fontWeight: '700' }}>
            Botón de Baja de Servicio
          </a>
          <span>•</span>
          <a href="#faq" style={{ color: '#cbd5e1', textDecoration: 'underline', fontWeight: '700' }}>
            Condiciones de Uso y Garantía
          </a>
        </div>
        <p style={{ marginBottom: '6px', color: '#cbd5e1', fontWeight: '600' }}>
          © 2026 TapPlus • ://tapplus.com.ar • Envíos a toda la Argentina y Latinoamérica
        </p>
        <p style={{ fontSize: '11px', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
          Las placas y calcos personalizados con logo a medida no admiten devolución por arrepentimiento una vez aprobada su producción (Art. 1116 CCyC). Las membresías mensuales o anuales pueden cancelarse en cualquier momento sin penalidad.
        </p>
      </footer>
    </div>
  );
}
  

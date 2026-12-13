import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request) {
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== 'Bearer ' + process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { data: placasIa, error } = await supabase
    .from('placas')
    .select('codigo, whatsapp_reportes, clics')
    .eq('ia_activa', true)
    .not('whatsapp_reportes', 'is', null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const resultados = [];

  for (const placa of placasIa || []) {
    const telefono = placa.whatsapp_reportes.replace(/\D/g, '');
    const toques = placa.clics || 0;

    const mensaje =
      '📊 Reporte Mensual TapPlus IA (Placa #' + placa.codigo + ')\n\n' +
      '¡Hola! Este es el resumen de rendimiento de tu placa NFC + QR:\n\n' +
      '✅ Toques y escaneos acumulados: ' + toques + '\n' +
      '🤖 Asistente IA de Reseñas: Activo 24/7\n\n' +
      '¿Querés actualizar algún enlace o sumar otra placa para tu local? Respondé este mensaje y te ayudamos.';

    if (process.env.ULTRAMSG_INSTANCE_ID && process.env.ULTRAMSG_TOKEN) {
    const urlUltra = 'https://api.ultramsg.com/' + process.env.ULTRAMSG_INSTANCE_ID + '/messages/chat';
      const numeroDestino = telefono.startsWith('54') ? telefono : '549' + telefono;

      const resp = await fetch(urlUltra, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: process.env.ULTRAMSG_TOKEN,
          to: numeroDestino,
          body: mensaje
        })
      });
      const dataWa = await resp.json();
      resultados.push({ codigo: placa.codigo, enviado: true, detalle: dataWa });
    } else {
      resultados.push({ codigo: placa.codigo, modo: 'simulacion', mensaje });
    }
  }

  return NextResponse.json({
    ok: true,
    procesadas: resultados.length,
    resultados
  });
}

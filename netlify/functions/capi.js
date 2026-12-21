// netlify/functions/capi.js
// Reenvía a Meta, desde el servidor, el mismo evento que ya mandó el navegador.
// El event_id compartido evita que se cuente dos veces.
// Variables de entorno en Netlify (nunca en el código):
//   META_PIXEL_ID, META_CAPI_TOKEN y, solo para pruebas, META_TEST_EVENT_CODE.

const PIXEL_ID = process.env.META_PIXEL_ID;
const ACCESS_TOKEN = process.env.META_CAPI_TOKEN;
const TEST_CODE = process.env.META_TEST_EVENT_CODE;

const NAME_OK = /^[A-Za-z0-9_]{1,40}$/;

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  // Sin credenciales responde 200 para no ensuciar la consola del visitante,
  // pero deja la marca "skipped" para que se note en las pruebas.
  if (!PIXEL_ID || !ACCESS_TOKEN) return { statusCode: 200, body: 'skipped: sin credenciales' };
  if ((event.body || '').length > 4000) return { statusCode: 413, body: 'too large' };

  try {
    const b = JSON.parse(event.body || '{}');
    if (typeof b.event_name !== 'string' || !NAME_OK.test(b.event_name)) {
      return { statusCode: 400, body: 'event_name invalido' };
    }
    const headers = event.headers || {};

    const userData = {
      client_ip_address: headers['x-nf-client-connection-ip'] || headers['client-ip'],
      client_user_agent: headers['user-agent'],
      fbp: typeof b.fbp === 'string' ? b.fbp.slice(0, 200) : undefined,
      fbc: typeof b.fbc === 'string' ? b.fbc.slice(0, 200) : undefined
    };

    const payload = {
      data: [{
        event_name: b.event_name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: typeof b.event_id === 'string' ? b.event_id.slice(0, 100) : undefined,
        event_source_url: typeof b.event_source_url === 'string' ? b.event_source_url.slice(0, 500) : undefined,
        action_source: 'website',
        user_data: userData
      }]
    };
    if (TEST_CODE) payload.test_event_code = TEST_CODE;

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${ACCESS_TOKEN}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    );
    const out = await res.text();
    return { statusCode: res.ok ? 200 : 502, body: out };
  } catch (err) {
    return { statusCode: 500, body: 'error' };
  }
};

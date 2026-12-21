/* Meta Pixel + Conversions API (CAPI) con deduplicación por event_id.
   Se carga en el <head> de cada página. El <noscript> del pixel va en el HTML, nunca aquí. */
(function () {
  var PIXEL_ID = '4721204021532371';

  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window,document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');

  // Apaga la detección automática: los eventos se disparan a propósito.
  fbq('set', 'autoConfig', false, PIXEL_ID);
  fbq('init', PIXEL_ID);

  function makeEventId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  }
  function getCookie(name) {
    var m = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return m ? m[2] : null;
  }
  function sendCapiEvent(eventName, eventId) {
    try {
      fetch('/.netlify/functions/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: eventName,
          event_id: eventId,
          event_source_url: window.location.href,
          fbp: getCookie('_fbp'),
          fbc: getCookie('_fbc')
        })
      }).catch(function () {});
    } catch (e) {}
  }

  // Un solo event_id viaja por el navegador y por el servidor: Meta cuenta uno.
  window.trackBoth = function (eventName, params) {
    var id = makeEventId(eventName.toLowerCase());
    fbq('track', eventName, params || {}, { eventID: id });
    sendCapiEvent(eventName, id);
  };
  window.trackCustomBoth = function (eventName, params) {
    var id = makeEventId(eventName);
    fbq('trackCustom', eventName, params || {}, { eventID: id });
    sendCapiEvent(eventName, id);
  };

  window.trackBoth('PageView');
})();

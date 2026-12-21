/* Eventos del blog: ViewContent + ver_blog al abrir un post, Contact al tocar WhatsApp. */
(function () {
  var titulo = document.body.getAttribute('data-post-title');
  var slug = document.body.getAttribute('data-post-slug');
  if (titulo && window.trackBoth) {
    trackBoth('ViewContent', { content_name: titulo, content_type: 'article' });
    if (window.trackCustomBoth) trackCustomBoth('ver_blog', { post_slug: slug });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (a && a.href && a.href.indexOf('wa.me') > -1 && window.trackBoth) {
      trackBoth('Contact', { content_name: 'blog_' + (slug || 'indice') });
    }
  });
})();

/* Código de anuncio hasta WhatsApp: si la persona llegó de un anuncio (A1, A2...) y luego lee el blog,
   el código guardado en la sesión se agrega al mensaje de WhatsApp. */
(function () {
  var code = null;
  try {
    var m = (new URLSearchParams(location.search).get('utm_content') || '').match(/\bA\d{1,3}\b/);
    code = m ? m[0] : sessionStorage.getItem('ad_code');
    if (m) sessionStorage.setItem('ad_code', m[0]);
  } catch (e) {}
  if (!code) return;
  document.querySelectorAll('a[href*="wa.me"]').forEach(function (a) {
    var u = new URL(a.href);
    var t = u.searchParams.get('text') || '';
    u.searchParams.set('text', (t + ' (' + code + ')').trim());
    a.href = u.toString();
  });
})();

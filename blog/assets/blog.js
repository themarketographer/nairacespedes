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

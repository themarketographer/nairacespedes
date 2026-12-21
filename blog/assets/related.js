/* Arma "Quizás te interese" al pie de cada post.
   Primero busca posts con la misma etiqueta y, si hay menos de 3, completa con otros. */
(function () {
  var host = document.getElementById('related');
  if (!host || !window.POSTS) return;
  var actual = host.getAttribute('data-slug');
  var yo = window.POSTS.filter(function (p) { return p.slug === actual; })[0];
  var otros = window.POSTS.filter(function (p) { return p.slug !== actual; });
  var iguales = otros.filter(function (p) { return yo && p.etiqueta === yo.etiqueta; });
  var resto = otros.filter(function (p) { return iguales.indexOf(p) === -1; });
  var lista = iguales.concat(resto).slice(0, 3);
  if (!lista.length) return;
  host.innerHTML = '<h2>Quizás te interese</h2><div class="related-grid">' + lista.map(function (p) {
    return '<a class="card" href="' + p.slug + '.html"><img src="' + p.imagen + '" alt="" loading="lazy" width="640" height="400">' +
      '<div><small>' + p.etiqueta + '</small><strong>' + p.titulo + '</strong></div></a>';
  }).join('') + '</div>';
})();

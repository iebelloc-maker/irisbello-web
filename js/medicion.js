/* Medición de clics a WhatsApp e Instagram (Google Analytics 4 y, si está, píxel de Meta).
   No envía datos personales: solo qué botón se pulsó y en qué parte de la página. */
(function () {
  function zona(el) {
    if (el.closest('footer')) return 'footer';
    if (el.closest('nav, header, .nav-mobile-menu')) return 'menu';
    return 'contenido';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || typeof gtag !== 'function') return;
    var href = a.href || '';
    var evento = null;
    if (/wa\.me|whatsapp\.com/i.test(href)) evento = 'whatsapp_click';
    else if (/instagram\.com/i.test(href)) evento = 'instagram_click';
    if (!evento) return;
    gtag('event', evento, {
      boton: (a.textContent.trim() || a.getAttribute('aria-label') || (evento === 'instagram_click' ? 'Instagram' : 'WhatsApp')).replace(/\s+/g, ' ').trim().slice(0, 80),
      zona: zona(a),
      pagina: location.pathname,
      transport_type: 'beacon'
    });
    // Donde está el píxel de Meta (Contacto, U·Verse), el clic a WhatsApp cuenta como "Contact".
    if (evento === 'whatsapp_click' && typeof fbq === 'function') fbq('track', 'Contact');
  }, true);
})();

// Aplica el tema y el tamaño de texto guardados antes de pintar la página, para evitar parpadeo.
// Va como archivo aparte (y no dentro del HTML) para cumplir la política de seguridad de contenido.
try {
  var t = localStorage.getItem('serena:tema')
  t = t ? JSON.parse(t) : 'sistema'
  var dark = t === 'oscuro' || (t === 'sistema' && matchMedia('(prefers-color-scheme: dark)').matches)
  if (dark) document.documentElement.classList.add('dark')
  if (JSON.parse(localStorage.getItem('serena:texto-grande') || 'false')) document.documentElement.classList.add('texto-grande')
} catch (e) {}

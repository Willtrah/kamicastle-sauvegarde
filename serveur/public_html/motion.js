// Édition 02 : animation progressive, sans dépendance ni blocage du défilement.
// Le contenu reste visible si le module échoue ou si le mouvement est réduit.
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
let cleanup = () => {};
function setupMotion() {
  cleanup();
  if (preference.matches) return;
  document.documentElement.classList.add('motion-ready');
  const reveals = document.querySelectorAll('.collection-heading, .section-topline, .slogans-copy, .ensemble-copy, .story-content, .faq-intro');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: .1 });
  reveals.forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  const hero = document.querySelector('.campaign-hero');
  const background = document.querySelector('.campaign-background');
  const title = document.querySelector('.campaign-title');
  const ticker = document.querySelector('.ticker');
  const track = document.querySelector('.ticker-track');
  let pending = 0;
  function update() {
    pending = 0;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom >= 0 && rect.top <= innerHeight) {
      const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
      background.style.transform = `translateY(${progress * 60}px) scale(${1 + progress * .035})`;
      title.style.transform = `translateY(${progress * -40}px)`;
    }
    const band = ticker.getBoundingClientRect();
    if (band.bottom >= 0 && band.top <= innerHeight) {
      track.style.transform = `translateX(${-Math.max(0, innerHeight-band.top) * .16}px)`;
    }
  }
  function schedule() { if (!pending) pending = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
  cleanup = () => {
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(pending);
    background.style.transform = title.style.transform = track.style.transform = '';
    document.documentElement.classList.remove('motion-ready');
    reveals.forEach(el => el.classList.remove('reveal', 'is-visible'));
  };
}
setupMotion();
preference.addEventListener('change', setupMotion);

const sections = [...document.querySelectorAll('.reveal-on-scroll')];
const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('revealed'); reveal.unobserve(entry.target); }
}), {threshold:.15});
sections.forEach(section => reveal.observe(section));

(() => {
  const params = new URLSearchParams(location.search);
  const exportMode = params.has('export');
  if (exportMode) document.body.classList.add('export');

  const fitDeck = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    document.documentElement.style.setProperty('--deck-scale', String(scale));
  };
  fitDeck();
  window.addEventListener('resize', fitDeck);
  window.visualViewport?.addEventListener('resize', fitDeck);
  document.addEventListener('fullscreenchange', fitDeck);

  const slides = [...document.querySelectorAll('.slide')];
  const counter = document.getElementById('counter');
  const progress = document.getElementById('progress');
  const title = document.getElementById('title');
  const note = document.getElementById('note');
  const noteCopy = document.getElementById('note-copy');
  const pause = document.getElementById('pause');
  let index = Math.max(0, Math.min(slides.length - 1, Number(location.hash.slice(1)) - 1 || 0));
  let beat = 0;
  let paused = false;
  let dataTimer;

  const events = [
    ['Leyendo lote desde SGRI…', 'calidad y términos identificados', '00:00'],
    ['Triangulando señales…', '6 fuentes comparables · frescura media', '00:18'],
    ['Calculando valor neto…', 'flete y plazo normalizados', '00:31'],
    ['Abriendo competencia…', '6 compradores verificados invitados', '01:05'],
    ['Registrando el cierre…', 'resultado real vuelve al ciclo', 'D+2'],
  ];

  function maxBeat(i = index) { return Number(slides[i].dataset.beats || 0); }

  function renderBeats() {
    slides[index].querySelectorAll('.beat').forEach(el => {
      const n = Number(el.dataset.beat || 0);
      el.classList.toggle('visible', exportMode || n <= beat);
    });
    document.body.dataset.beat = String(beat);
    counter.textContent = `${index + 1}.${beat} / ${slides.length}`;
    const total = slides.reduce((n, s) => n + Number(s.dataset.beats || 0) + 1, 0);
    const done = slides.slice(0, index).reduce((n, s) => n + Number(s.dataset.beats || 0) + 1, 0) + beat + 1;
    progress.style.width = `${(done / total) * 100}%`;
  }

  function startDataConsole() {
    clearInterval(dataTimer);
    let cursor = 0;
    const paint = () => {
      const [label, result, time] = events[cursor];
      document.getElementById('data-event').textContent = label;
      document.getElementById('data-result').textContent = result;
      document.getElementById('data-time').textContent = time;
      cursor = (cursor + 1) % events.length;
    };
    if (index === 1) paint();
    if (index === 1 && !exportMode && !paused) dataTimer = setInterval(paint, 1750);
  }

  function show(nextIndex, nextBeat = 0, push = true) {
    index = Math.max(0, Math.min(slides.length - 1, nextIndex));
    beat = Math.max(0, Math.min(maxBeat(index), nextBeat));
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
    title.textContent = slides[index].dataset.title || '';
    noteCopy.textContent = slides[index].dataset.note || '';
    if (push) history.replaceState(null, '', `${location.pathname}${location.search}#${index + 1}`);
    renderBeats();
    startDataConsole();
  }

  function next() {
    if (beat < maxBeat()) show(index, beat + 1);
    else if (index < slides.length - 1) show(index + 1, 0);
  }
  function prev() {
    if (beat > 0) show(index, beat - 1);
    else if (index > 0) show(index - 1, maxBeat(index - 1));
  }
  function toggleNotes() { note.hidden = !note.hidden; }
  function togglePause() {
    paused = !paused;
    document.body.classList.toggle('paused', paused);
    pause.textContent = paused ? '▶' : 'Ⅱ';
    startDataConsole();
  }
  async function fullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen?.();
    else await document.documentElement.requestFullscreen?.();
    requestAnimationFrame(fitDeck);
  }

  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);
  document.getElementById('notes').addEventListener('click', toggleNotes);
  document.getElementById('pause').addEventListener('click', togglePause);
  document.getElementById('fullscreen').addEventListener('click', fullscreen);
  window.addEventListener('keydown', event => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(event.key)) { event.preventDefault(); next(); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(event.key)) { event.preventDefault(); prev(); }
    if (event.key.toLowerCase() === 'n') toggleNotes();
    if (event.key.toLowerCase() === 'p') togglePause();
    if (event.key.toLowerCase() === 'f') fullscreen();
    if (event.key === 'Home') show(0, 0);
    if (event.key === 'End') show(slides.length - 1, maxBeat(slides.length - 1));
  });
  window.addEventListener('hashchange', () => show(Number(location.hash.slice(1)) - 1, exportMode ? maxBeat(Number(location.hash.slice(1)) - 1) : 0, false));
  show(index, exportMode ? maxBeat(index) : 0, false);
})();

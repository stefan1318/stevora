// The room is a local simulation. No device requests or persistent settings.
(() => {
  const hero = document.querySelector('.hero');
  const inside = selector => hero.querySelector(selector);
  const buttons = [...hero.querySelectorAll('[data-mode]')];
  const points = [...hero.querySelectorAll('[data-device]')];
  const panel = inside('#adjust');
  const slider = inside('#level');
  const expand = inside('#expand');
  const sound = inside('#sound');
  const glass = inside('.interior');
  const scenes = {
    morning: {light: 0, blinds: 0, climate: 21, chord: [50,57,61,64,69,76]},
    sunset:  {light: 80, blinds: 0, climate: 22, chord: [48,55,59,62,67,74]},
    cinema:  {light: 35, blinds: 40, climate: 23, chord: [45,52,55,60,67,72]},
    night:   {light: 10, blinds: 0, climate: 19, chord: [41,48,52,55,60,67]}
  };
  const limits = {
    light: [0,100,5,'%'], blinds: [0,100,5,'%'], climate: [16,30,1,'°']
  };
  let scene = scenes.sunset;
  let state = {...scene};
  let active;
  const format = key => state[key] + limits[key][3];

  function paint() {
    // Use the night exposure to extinguish the pendant without darkening the view outside.
    const delta = state.light - scene.light;
    const temperature = state.climate - scene.climate;
    hero.style.setProperty('--drop',state.blinds / 100);
    hero.style.setProperty('--dimming',Math.min(1,Math.max(0,-delta / (scene.light || 1))));
    hero.style.setProperty('--warm',Math.max(0,delta / 240 + temperature * .018));
    glass.style.filter = 'brightness(' + (1 + delta * .005) + ') hue-rotate(' + (-temperature * 1.4) + 'deg)';
    points.forEach(point => {
      point.querySelector('.reading').textContent = format(point.dataset.device);
    });
    if (active) {
      const reading = format(active.dataset.device);
      slider.setAttribute('aria-valuetext',reading);
      inside('#value').textContent = reading;
      inside('.decrease').disabled = slider.value === slider.min;
      inside('.increase').disabled = slider.value === slider.max;
    }
  }

  function dismiss(focus = false) {
    if (!active) return;
    if (focus) active.focus({preventScroll:true});
    active.setAttribute('aria-expanded','false');
    active = null;
    panel.hidden = true;
    hero.classList.remove('adjusting');
  }

  function layout() {
    const bounds = hero.getBoundingClientRect();
    const eyebrow = inside('.hero-text').offsetTop;
    hero.style.setProperty('--copy-height',inside('.scene-bar').offsetTop - eyebrow - 22 + 'px');
    if (!active) return;
    const r = active.getBoundingClientRect();
    let x = r.left - bounds.left + (r.width - panel.offsetWidth)/2;
    if (active.dataset.device === 'blinds' && bounds.width >= 900 && !hero.classList.contains('expanded')) {
      x = Math.max(x, inside('h1').getBoundingClientRect().right - bounds.left + 12);
    }
    const y = r.top - bounds.top;
    const above = y - panel.offsetHeight - 15;
    panel.style.left = Math.max(12, Math.min(x, bounds.width - panel.offsetWidth - 12)) + 'px';
    const top = above > 100 && y > bounds.height * .48 ? above : y + r.height + 15;
    panel.style.top = Math.min(top,bounds.height - panel.offsetHeight - 12) + 'px';
  }
  new ResizeObserver(layout).observe(inside('.hero-text'));
  new ResizeObserver(layout).observe(hero);
  document.addEventListener('languagechange', layout);
  points.forEach(point => point.onclick = () => {
    const same = point === active;
    dismiss();
    if (same) return;
    active = point;
    point.setAttribute('aria-expanded','true');
    const key = point.dataset.device;
    const [min,max,step] = limits[key];
    Object.assign(slider,{min,max,step,value:state[key]});
    panel.querySelectorAll('label span').forEach(label => label.hidden = label.dataset.i18n !== 'ctrl.' + key);
    panel.hidden = false;
    paint();
    layout();
    slider.focus({preventScroll:true});
  });
  slider.oninput = () => {
    state[active.dataset.device] = +slider.value;
    paint();
  };
  slider.onpointerdown = () => hero.classList.add('adjusting');
  slider.onchange = slider.onpointerup = slider.onpointercancel = slider.onlostpointercapture = () => hero.classList.remove('adjusting');
  inside('.decrease').onclick = () => { slider.stepDown(); slider.oninput(); };
  inside('.increase').onclick = () => { slider.stepUp(); slider.oninput(); };
  inside('#adjust .dismiss').onclick = () => dismiss(true);
  document.addEventListener('click', event => {
    if (!event.target.closest('.hotspot,#adjust')) dismiss();
  });
  buttons.forEach(button => button.onclick = () => {
    dismiss();
    hero.dataset.scene = button.dataset.mode;
    scene = scenes[hero.dataset.scene];
    state = {...scene};
    buttons.forEach(btn => btn.setAttribute('aria-pressed', btn === button));
    hero.querySelectorAll('.scene').forEach(img => {
      img.classList.toggle('active',img.src.endsWith('/' + hero.dataset.scene + '.webp'));
    });
    paint();
    beat = 0;
  });
  expand.onclick = () => {
    dismiss();
    const isOpen = hero.classList.toggle('expanded');
    expand.setAttribute('aria-pressed',isOpen);
    document.querySelectorAll('main > :not(.hero),footer,.nav').forEach(el => el.inert = isOpen);
    if (isOpen) window.scrollTo({top:0,behavior:'instant'});
  };
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape') return;
    if (active) dismiss(true);
    else if (hero.classList.contains('expanded')) expand.click();
  });

  // Soft, scene-specific arpeggios. No automatic playback or remote media.
  let context, output, timer, beat = 0;
  function playNote() {
    const sequence = [0,2,4,3,1,2,5,4,0,3,2,4,1,5,3,2];
    const midi = scene.chord[sequence[beat++ % sequence.length]];
    const start = context.currentTime;
    const hz = 440 * 2 ** ((midi-69)/12);
    for (const harmonic of [1,2]) {
      const source = context.createOscillator(), envelope = context.createGain();
      source.frequency.value = hz * harmonic;
      const gain = envelope.gain;
      gain.setValueAtTime(0,start);
      gain.linearRampToValueAtTime(harmonic===1 ? .055 : .009,start+.08);
      gain.exponentialRampToValueAtTime(.0001,start+4.8/harmonic);
      source.connect(envelope).connect(output);
      source.start(start);
      source.stop(start+5);
    }
  }
  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    const previous = context;
    output.gain.setTargetAtTime(0,previous.currentTime,.075);
    setTimeout(() => previous.close(),500);
    sound.setAttribute('aria-pressed','false');
  }
  sound.hidden = !window.AudioContext;
  sound.onclick = () => {
    if (timer) return stop();
    context = new AudioContext();
    context.resume();
    output = context.createGain();
    output.connect(context.destination);
    beat = 0;
    playNote();
    timer = setInterval(playNote,720);
    sound.setAttribute('aria-pressed','true');
  };
  document.addEventListener('visibilitychange',() => {if (document.hidden) stop()});
  document.addEventListener('play',stop,true);
  document.addEventListener('click',event => {
    if (event.target.closest('[href="#demo"],.watch')) stop();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) { stop(); dismiss(); }
  }).observe(hero);
  paint();
  layout();
})();

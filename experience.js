(() => {
  const all = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = all('.pin');
  const shades = all('.shade');
  const modes = all('[data-mode]');
  // Demo only. Zone order is entrance, living room, bedroom.
  const scenes = {home:'111', moon:'100', away:'000'};
  function lighting(state) {
    pins.forEach((pin,i) => {
      pin.setAttribute('aria-pressed',state[i] === '1');
      shades[i].classList.toggle('off',state[i] === '0');
    });
    modes.forEach(button => button.setAttribute('aria-pressed',scenes[button.dataset.mode] === state));
  }
  modes.forEach(button => button.onclick = () => lighting(scenes[button.dataset.mode]));
  pins.forEach(pin => pin.onclick = () => {
    lighting(pins.map(other => Number((other.getAttribute('aria-pressed') === 'true') !== (pin === other))).join(''));
  });

  function switcher(section, panelSelector) {
    const buttons = all(section+' .switcher button');
    const panels = all(panelSelector);
    function select(index) {
      panels.forEach((panel,i) => {
        buttons[i].setAttribute('aria-pressed',i === index);
        panel.hidden = i !== index;
        if (panel.hidden) panel.querySelectorAll('video').forEach(video => video.pause());
      });
    }
    buttons.forEach((button,i) => button.onclick = () => select(i));
    select(0);
    return select;
  }
  const videoTab = switcher('#video','.clip');
  const catalog = switcher('#install','.catalog-page');
  all('a[href="#install"]').forEach(link => link.addEventListener('click',() => catalog(0)));
  function revealAnchor() {
    if (['#lan-devices','#wireless-devices'].includes(location.hash)) catalog(3);
    if (['#app-ios','#app-android'].includes(location.hash)) videoTab(2);
    if (location.hash === '#live') videoTab(1);
  }
  revealAnchor();
  window.addEventListener('hashchange',revealAnchor);
  all('video').forEach(player => player.onplay = () => {
    all('video').forEach(other => { if (other !== player) other.pause() });
  });

  const angles = all('.angles button');
  const views = all('.views img');
  angles.forEach((button,index) => button.onclick = () => {
    angles.forEach((item,i) => {
      item.setAttribute('aria-pressed',i === index);
      views[i].hidden = i !== index;
    });
  });

  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('appear');
    reveal.unobserve(entry.target);
  }));
  all('.sec h2,.grid,.panels,.phones,.viewer,.hub-options,.packs').forEach(el => reveal.observe(el));

  // Perspective star field. Project points in camera space onto the hero.
  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stars = Array.from({length:520}, () => ({
    x:Math.random() - .5,y:Math.random() - .5,z:Math.random()
  }));
  let x=0,y=0,frame,visible=false,last=0;
  canvas.parentElement.onpointermove = e => {
    const rect = canvas.getBoundingClientRect();
    x = (e.clientX-rect.left)/rect.width - .5;
    y = (e.clientY-rect.top)/rect.height - .5;
  };
  function render(now) {
    if (!reduced.matches && visible && !document.hidden) frame=requestAnimationFrame(render);
    if (now && now-last < 32) return;
    last = now;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#8cdaff';
    for (const point of stars) {
      const z = (point.z + 1 - (now/60000)%1)%1;
      const scale = 1/(.3+z);
      const px = w*(.5+point.x*scale)-x*20*scale;
      const py = h*(.5+point.y*scale)-y*12*scale;
      ctx.globalAlpha = Math.sin(z*Math.PI)*.52;
      ctx.beginPath();
      ctx.arc(px,py,.67*scale,0,Math.PI*2);
      ctx.fill();
    }
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const density = Math.min(1.5,devicePixelRatio);
    canvas.width = canvas.clientWidth*density;
    canvas.height = canvas.clientHeight*density;
    render(0);
  }
  new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;refresh()}).observe(canvas);
  new ResizeObserver(refresh).observe(canvas);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
})();

// Only load the simulated home when a visitor opens it.
(() => {
  const panel = document.querySelector('#demo');
  const template = panel.querySelector('iframe');
  template.remove();
  function start() {
    // A new frame resets the simulation without adding browser history entries.
    panel.querySelector('iframe')?.remove();
    const frame = template.cloneNode();
    frame.src = 'demo/index.html?lang=' + document.documentElement.lang;
    panel.append(frame);
  }
  function sync() {
    if (location.hash === '#demo') {
      if (panel.open) return;
      document.querySelectorAll('video').forEach(video => video.pause());
      panel.showModal();
      start();
    } else if (panel.open) panel.close();
  }
  panel.querySelector('.reset-demo').onclick = start;
  panel.querySelector('.exit-demo').onclick = () => panel.close();
  panel.onclose = () => {
    panel.querySelector('iframe')?.remove();
    if (location.hash === '#demo') {
      if (history.state?.demo) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
    }
  };
  document.querySelectorAll('a[href="#demo"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({demo:true}, '', '#demo');
      sync();
    });
  });
  window.addEventListener('hashchange', sync);
  sync();
})();

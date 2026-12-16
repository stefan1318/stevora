(() => {
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = one('.nav');
  const links = all('#menu > a');
  const destinations = links.map(link => one(link.hash)).sort((a,b) => a.offsetTop - b.offsetTop);
  function navigation() {
    nav.classList.toggle('scrolled', window.scrollY > 38);
    const section = destinations.filter(el => el.getBoundingClientRect().top <= 135).pop();
    links.forEach(link => link.classList.toggle('current',link.hash === '#' + section?.id));
  }
  window.addEventListener('scroll',navigation,{passive:true});
  navigation();

  function switcher(buttonSelector, panelSelector) {
    const buttons = all(buttonSelector);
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
  const videoTab = switcher('#video .switcher button','.clip');
  const catalog = switcher('#install .switcher button','.catalog-page');
  const angle = switcher('.angles button','.views img');
  switcher('.platform-choices button','.platform-art > *');
  const device = one('.device-preview');
  const previewLayout = matchMedia('(max-width:690px)');
  function preview() {
    const current = one('.flist details[open]');
    const mobile = previewLayout.matches;
    device.hidden = mobile && !current;
    if (mobile && current) current.append(device);
    if (!mobile) one('.showcase').prepend(device);
    if (current) {
      const index = all('.flist details').indexOf(current);
      all('.device-preview img').forEach((img,i) => img.hidden = i !== index);
    }
  }
  all('.flist details').forEach(detail => detail.ontoggle = preview);
  previewLayout.addEventListener('change', preview);
  preview();
  function revealAnchor() {
    const hash = location.hash;
    if (['#lan-devices','#wireless-devices'].includes(hash)) {
      catalog(3);
      one('#device-hub').value = 'all';
      one('#device-hub').dispatchEvent(new Event('change'));
    }
    if (['#app-ios','#app-android'].includes(hash)) videoTab(2);
    if (hash === '#live') videoTab(1);
    if (hash === '#tour') videoTab(0);
    if (['#privacy','#terms'].includes(hash)) one(hash).open = true;
    if (['#development-form','#development-video'].includes(hash)) one('.build-details').open = true;
    if (['#lan-devices','#wireless-devices','#app-ios','#app-android','#tour','#live','#terms','#privacy','#development-form','#development-video'].includes(hash)) {
      one(hash).scrollIntoView({behavior:'instant'});
    }
  }
  all('a[href="#install"]').forEach(link => link.addEventListener('click',() => catalog(0)));
  revealAnchor();
  window.addEventListener('hashchange',revealAnchor);

  // The hero opens the launch film in a cinema view without duplicating playback.
  const cinema = one('#cinema');
  const overview = one('#launch');
  const home = overview.parentNode;
  one('.watch').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    cinema.append(overview);
    cinema.showModal();
    overview.currentTime = 0;
    overview.play().catch(() => { /* Keep native controls available. */ });
  };
  one('#cinema .dismiss').onclick = () => cinema.close();
  cinema.onclose = () => {
    overview.pause();
    home.append(overview);
  };
  all('video').forEach(player => player.onplay = () => {
    all('video').forEach(other => { if (other !== player) other.pause() });
  });
  one('.build-details').ontoggle = event => {
    if (!event.currentTarget.open) one('#development-video').pause();
  };

  // Room view and touch rotation using the same artwork as the interactive demo.
  const rooms = all('.room-picker button');
  const model = one('.model');
  let chosen = 0, rotation = 0;
  function showRoom(index,turn) {
    chosen = index;
    rotation = Math.min(4,Math.max(-4,turn));
    const room = rooms[index];
    rooms.forEach(button => button.setAttribute('aria-pressed', button === room));
    model.src = 'demo/art/' + room.dataset.room + (rotation || '') + '.webp';
    model.alt = room.textContent;
    one('[data-turn="-1"]').disabled = rotation === -4;
    one('[data-turn="1"]').disabled = rotation === 4;
    one('.launch-room').dataset.start = String(index+1);
  }
  rooms.forEach((room,i) => room.onclick = () => {
    showRoom(i,0);
    if (!reduce.matches) model.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350});
  });
  all('[data-turn]').forEach(button => button.onclick = () => {
    const delta = Number(button.dataset.turn);
    showRoom(chosen,delta ? rotation+delta : 0);
  });
  showRoom(0,0);
  function drag(element,threshold,step) {
    let x = 0;
    element.onpointerdown = event => {
      if (!event.isPrimary) return;
      x = event.clientX;
      element.setPointerCapture(event.pointerId);
    };
    element.onpointermove = event => {
      if (!element.hasPointerCapture(event.pointerId)) return;
      const distance = x - event.clientX;
      if (Math.abs(distance) < threshold) return;
      step(Math.sign(distance));
      x = event.clientX;
    };
  }
  drag(model,28,delta => showRoom(chosen,rotation+delta));
  const angles = all('.angles button');
  all('.views img').forEach(img => img.draggable = false);
  drag(one('.views'),75,delta => {
    const current = angles.indexOf(one('.angles [aria-pressed=true]'));
    angle((current+delta+angles.length)%angles.length);
  });

  // Derive the recommendation and the enquiry fields from the actual package card.
  const options = all('.answers button');
  const packages = all('.packs:not(.one) .pack');
  const result = one('.result');
  let selection = -1;
  function recommend(index) {
    selection = index;
    options.forEach((button,i) => button.setAttribute('aria-pressed',i === index));
    packages.forEach((card,i) => card.classList.toggle('highlight',i === index));
    result.hidden = index < 0;
    if (result.hidden) return;
    const card = packages[index];
    result.querySelector('span').textContent = card.querySelector('h3').textContent + ' · ' + card.querySelector('.pk-p b').textContent;
  }
  options.forEach((button,i) => button.onclick = () => recommend(i));
  result.onclick = event => {
    event.preventDefault();
    packages[selection].querySelector('[data-pack]').click();
  };
  recommend(-1);
  document.addEventListener('languagechange',() => {
    recommend(selection);
    model.alt = rooms[chosen].textContent;
  });
  all('.contacts [data-site]').forEach(label => {
    const scheme = {phone:'tel:',email:'mailto:'}[label.dataset.site];
    if (!scheme) return;
    const link = document.createElement('a');
    link.href = scheme + label.textContent;
    label.replaceWith(link);
    link.append(label);
  });
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('appear');
    reveal.unobserve(entry.target);
  }));
  all('.kicker,.sec h2,.grid,.viewer,.turntable,.showcase,.platform,.build-hero').forEach(el => reveal.observe(el));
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
    frame.src = 'demo/index.html?lang=' + document.documentElement.lang + "&room=" + (history.state?.room || 1);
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
      history.pushState({demo:true,room:link.dataset.start || "1"}, '', '#demo');
      sync();
    });
  });
  window.addEventListener('hashchange', sync);
  sync();
})();

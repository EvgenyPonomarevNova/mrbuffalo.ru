(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const products = window.buffaloLineup;
  const file = (dir, id, ext = 'webp') => 'assets/campaign/' + dir + '/' + id + '.' + ext;
  const urlOf = (id, hash = '') => '?product=' + id + hash;
  const productAt = id => products.find(p => p.id === id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const film = $('.hero-video');
  const toggle = $('#motion-toggle');
  const toggleText = toggle.querySelector('span');
  const mainStage = $('#top');
  const library = $('#library');
  const qr = $('#qr');
  const gallery = $('#gallery');
  const quickList = $('#quick-list');
  const snapshot = $('.snapshot');
  const genitives = ['Виталия','Дениса','Константина','Дмитрия','Владимира','Сергея','Максима','Андрея'];
  const scenes = ['Мейн-кун тянется лапой к подушке', 'Шоколадный кот у кухонного стола', 'Белая кошка уснула на раскрытой книге', 'Светлый котёнок изучает полки', 'Рыжий спаниель на лесной тропе', 'Лабрадор принёс кроссовок', 'Йоркширский терьер со своим мячиком', 'Щенок корги у калитки'];
  const isPlainClick = e => e.button === 0 && !(e.shiftKey || e.ctrlKey || e.altKey || e.metaKey);
  const audienceName = p => (p.audience + (p.detail ? ' ' + p.detail : '')).replace(' и для беременных', ', беременных');
  const fullName = p => audienceName(p) + ' — ' + p.flavor.toLowerCase();
  const group = p => ({'04':'Котята','07':'Мелкие породы','08':'Щенки'})[p.id] || (p.animal === 'cat' ? 'Кошки' : 'Собаки');
  const arrow = $('.store .icon').outerHTML;
  let active, smooth, tick, observer, motion;
  const visible = !location.hash || location.hash === '#top';
  let entryPending = !visible;
  let hidden = false;
  let draftCopy;
  let manuallyPaused = false, requestedPlay = false, blocked = false;
  film.muted = true;
  const setText = (el, value) => { if (el.textContent !== value) el.textContent = value; };
  const headline = $('#announce');
  const question = $('#question');
  const defaultStatus = $('#result').textContent;
  const qrSelect = $('#qr-select');
  const announcement = () => setText(headline, active.name + '. ' + fullName(active));

  // Card text comes exclusively from the eight curated entries, never from a query value.
  for (const p of products) {
    const tile = document.createElement('a');
    tile.className = 'tile';
    tile.href = urlOf(p.id,'#story');
    tile.dataset.pick = p.id;
    tile.dataset.kind = p.animal;
    tile.setAttribute('aria-label', p.name + ' — ' + fullName(p));
    tile.style.setProperty('--swatch', p.ink);
    tile.style.setProperty('--shade', p.color);
    tile.innerHTML =
      '<span class="tile-head" data-n="' + p.id + '"><img src="' + file('people', p.id+'-sm') + '" loading="lazy" width="300" height="375" alt=""></span>' +
      '<span class="tile-caption"><strong>' + p.short + '</strong>' + arrow + '</span>' +
      '<span class="tile-taste">' + p.flavor + ' · ' + group(p) + '</span>';
    const quick = tile.cloneNode(true);
    quick.href = urlOf(p.id);
    quickList.append(quick);
    tile.setAttribute('aria-label','Читать историю. ' + p.short + ' и ' + p.companion);
    tile.querySelector('.tile-taste').textContent = p.quote;
    gallery.append(tile);
    qrSelect.add(new Option(p.id + ' · ' + p.short + ' · ' + p.flavor, p.id));
  }

  function showPet(expanded) {
    snapshot.setAttribute('aria-pressed', String(expanded));
    snapshot.setAttribute('aria-label', expanded ? 'Вернуться к портрету' : 'Увеличить фото питомца');
    snapshot.closest('.still').classList.toggle('expanded', expanded);
  }
  snapshot.addEventListener('click',()=>showPet(snapshot.getAttribute('aria-pressed')!=='true'));
  snapshot.addEventListener('keydown',event=>{if(event.key==='Escape')showPet(false)});

  function applyProduct(p) {
    if(!p || p === active) return;
    if (active) active.draft = question.value;
    question.value = p.draft || '';
    active = p;
    const i = products.indexOf(p);
    const text = {...p, genitive: genitives[i], audienceAll:audienceName(p), audienceLower:audienceName(p).toLowerCase(),
      flavorLower: p.flavor.toLowerCase(), story0: p.story[0], story1: p.story[1]};
    root.dataset.product = p.id;
    root.dataset.pet = p.animal;
    showPet(false);
    const next = products[(i+1)%products.length];
    $('.next-story').href = urlOf(next.id,'#story');
    $('.next-story').setAttribute('aria-label','Следующая история. '+next.short+' и '+next.companion);
    root.style.setProperty('--mark', p.ink);
    root.style.setProperty('--tone', p.color);
    root.style.setProperty('--light', p.light);
    $('#hero-thumb').src = file('people',p.id+'-sm');
    document.title = 'Mr. Buffalo · ' + p.short + ' · ' + fullName(p);
    for (const el of $$('[data-bind]')) setText(el, text[el.dataset.bind]);
    for (const img of $$('[data-photo]')) {
      const key = img.dataset.photo;
      if (img.id !== 'draft-pack') img.alt = key === 'people' ? p.alt : key === 'scenes' ? scenes[i] : 'Mr. Buffalo. ' + fullName(p);
      img.src = file(key, p.id);
    }
    for(const el of $$('[data-pick]')) {
      if(el.dataset.pick === p.id) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    }
    question.setCustomValidity('');
    setText($('#result'),defaultStatus);
    draftCopy = undefined;
  }

  function moveTo(section, instant = true, focus = false) {
    if (!section) return;
    if (focus) section.focus({preventScroll:true});
    if (smooth) {
      smooth.resize();
      smooth.scrollTo(section, { immediate:instant, force:true });
    } else {
      section.scrollIntoView({block:'start',behavior:instant || reduced.matches ? 'instant' : 'smooth'});
    }
  }
  function select(p, atFood, focus, atStory = false) {
    const changed = p !== active;
    const target = atStory ? $('#story') : atFood ? $('#description') : mainStage;
    const hash = atStory ? '#story' : atFood ? '#description' : '';
    if (changed || location.hash !== hash) history.pushState({}, '', urlOf(p.id,hash));
    applyProduct(p);
    moveTo(target, true, focus);
    announcement();
    if (!changed || reduced.matches || !window.gsap) return;
    const images = atStory ? ['#portrait', '.story-copy h2','.signature'] : atFood ? ['.product-visual .pouch', '.product-copy h2','.target'] : ['.thumb img','.choice strong','.jump b'];
    gsap.fromTo(images,{opacity:.5,y:13},{opacity:1,y:0,duration:.52,ease:'power3.out',stagger:.04,overwrite:true,clearProps:'transform,opacity'});
  }
  function step(delta, atFood = false) {
    const i = (products.indexOf(active) + delta + products.length) % products.length;
    select(products[i], atFood, false);
  }

  // The first screen is one continuous copy of the original v1 film.
  // Switching the hero only swaps the product data, without changing the media element.
  function reflectPlayback(){
    const paused = film.paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Включить видео' : 'Приостановить видео');
    setText(toggleText, paused ? 'Включить' : 'Пауза');
  }
  function syncFilm(){
    const saveMotion = (reduced.matches || navigator.connection?.saveData) && !requestedPlay;
    const withinView = mainStage.getBoundingClientRect().bottom > window.innerHeight*.04;
    const shouldPlay = !entryPending && withinView && !hidden && !document.hidden && !manuallyPaused &&
      !saveMotion && !blocked && !$('dialog[open]');
    film.autoplay = Boolean(shouldPlay);
    if (!shouldPlay) {
      film.pause();
    } else if (film.paused) {
      if (!film.hasAttribute('src')) film.src = film.dataset.src;
      film.play().catch(err=>{
        if(err.name !== 'AbortError') blocked = true;
        reflectPlayback();
      });
    }
    reflectPlayback();
  }
  toggle.addEventListener('click',()=>{
    manuallyPaused = !film.paused;
    requestedPlay = !manuallyPaused;
    blocked = false;
    syncFilm();
  });
  film.addEventListener('playing',syncFilm);
  film.addEventListener('pause',reflectPlayback);

  function show(dialog) {
    if (dialog.open) return;
    smooth?.stop();
    dialog.showModal();
    dialog.scrollTop = 0;
    syncFilm();
  }
  function closeOpen() {
    const dialog = $('dialog[open]');
    if (dialog) dialog.close();
    smooth?.start();
  }
  for (const dialog of $$('dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if(!$('dialog[open]')) smooth?.start();
      syncFilm();
    });
  }

  function updateQR(p) {
    qrSelect.value = p.id;
    qr.style.setProperty('--tone', p.color);
    $('#qr-pack').src = file('packs',p.id);
    $('#qr-pack').alt = p.name + ', ' + p.note.toLowerCase();
    setText($('#qr-name'),p.name);
    setText($('#qr-detail'),fullName(p));
    for(const a of $$('[data-side]')){
      const side = a.dataset.side;
      a.href = 'q/'+p.id+'/'+side+'/';
      const img = a.querySelector('img');
      img.src = file('qr', p.id+'-'+side, 'svg');
      img.alt = 'QR https://www.mrbuffalo.ru/q/'+p.id+'/'+side;
    }
  }
  qrSelect.addEventListener('change',()=>{
    const item = productAt(qrSelect.value);
    updateQR(item);
    // Restore the selected pair even if Back reloads this document without the page cache.
    if(location.hash === '#qr'){
      history.replaceState({}, '', urlOf(item.id, '#qr'));
      applyProduct(item);
    }
  });
  $('[data-qr]').addEventListener('click',e=>{
    if(!isPlainClick(e)) return;
    e.preventDefault();updateQR(active);show(qr);
  });
  qr.addEventListener('close',()=>{
    if(location.hash === '#qr') history.replaceState({},'',location.pathname+location.search);
  });
  $$('[data-library]').forEach(a=>a.addEventListener('click',e=>{
    if(!isPlainClick(e)) return;
    e.preventDefault();
    const atFood = !!a.closest('#description');
    setText($('#library-title'), atFood ? 'Выберите корм' : 'Выберите героя');
    quickList.classList.toggle('pack-choices', atFood);
    for (const link of quickList.children) {
      const product = productAt(link.dataset.pick);
      link.href=urlOf(product.id,atFood?'#description':'');
      const img=link.querySelector('img');
      img.src=file(atFood?'packs':'people',product.id+'-sm');
      setText(link.querySelector('strong'),atFood?product.flavor:product.short);
      setText(link.querySelector('.tile-taste'),atFood?audienceName(product):product.flavor+' · '+group(product));
      link.setAttribute('aria-label',atFood?fullName(product):product.name+' — '+fullName(product));
    }
    show(library);
    library.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }));
  $$('[data-pick]').forEach(a=>a.addEventListener('click',e=>{
    if(!isPlainClick(e)) return;
    e.preventDefault();closeOpen();
    select(productAt(a.dataset.pick),a.hash === '#description',true,a.hash === '#story');
  }));
  function nextStory(delta,focus){
    const i = (products.indexOf(active) + delta + products.length) % products.length;
    select(products[i],false,focus,true);
  }
  $('.next-story').addEventListener('click',e=>{
    if (!isPlainClick(e)) return;
    e.preventDefault();nextStory(1,true);
  });
  $$('[data-buy]').forEach(button=>button.addEventListener('click',()=>show($('#buy'))));
  $$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
    const val = button.dataset.filter;
    for(const tab of $$('[data-filter]')) tab.setAttribute('aria-pressed',String(tab === button));
    for(const a of $$('#gallery .tile')) a.hidden = val !== 'all' && a.dataset.kind !== val;
    smooth?.resize();
  }));
  $$('[data-step]').forEach(button=>button.addEventListener('click',()=>step(+button.dataset.step)));
  $$('[data-pack-step]').forEach(button=>button.addEventListener('click',()=>step(+button.dataset.packStep,true)));
  let touch;
  mainStage.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !e.target.closest('button,a') ? e.touches[0] : null;
  }, {passive:true});
  mainStage.addEventListener('touchend', e => {
    if (!touch || e.touches.length) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - touch.clientX, dy = end.clientY - touch.clientY;
    if(Math.abs(dx) > 62 && Math.abs(dx)>2*Math.abs(dy)) step(dx<0?1:-1);
    touch = null;
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || $('dialog[open]') ||
        e.target.closest('textarea,input,select,[contenteditable]') || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    if (window.scrollY < 50 || e.target.closest('.product-counter')) {
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1,!!e.target.closest('.product-counter'));
    } else if (Math.abs($('#story').getBoundingClientRect().top)<56) {
      e.preventDefault();nextStory(e.key==='ArrowLeft'?-1:1,true);
    }
  });

  // The draft stays on this device. Nothing is posted from GitHub Pages.
  question.addEventListener('input',()=>{
    question.setCustomValidity('');
    setText($('#result'),defaultStatus);
    draftCopy = undefined;
  });
  $('#draft').addEventListener('submit',async e=>{
    e.preventDefault();
    const text = question.value.trim();
    if(!text) {
      question.setCustomValidity('Введите вопрос о корме.');
      question.reportValidity();
      return;
    }
    const copy = 'Mr. Buffalo. ' + fullName(active) + '\n' + text;
    draftCopy = copy;
    try{
      await navigator.clipboard.writeText(copy);
      if(draftCopy===copy) setText($('#result'),'Скопировано. Откройте сайт бренда и вставьте вопрос в форму «Напишите нам».');
    } catch {
      if(draftCopy!==copy) return;
      question.focus();question.select();
      setText($('#result'),'Скопируйте выделенный вопрос вручную. В форме «Напишите нам» на сайте бренда укажите и название корма.');
    }
  });

  const sections = new Map($$('main [id][tabindex="-1"]').map(el=>['#'+el.id,el]));
  function navigate(){
    closeOpen();
    const p = productAt(new URLSearchParams(location.search).get('product'));
    applyProduct(p || products[0]);
    if(location.hash === '#qr') {
      updateQR(active);
      show(qr);
      return;
    }
    moveTo(sections.get(location.hash) || mainStage, true);
  }
  $$('a[href^="#"]').forEach(a=>{
    if (a.matches('[data-library],[data-qr]')) return;
    a.addEventListener('click', e=>{
      const section = sections.get(a.hash);
      if(!isPlainClick(e) || !section) return;
      e.preventDefault();
      if(location.hash!==a.hash) history.pushState({},'',a.hash);
      moveTo(section,false,true);
    });
  });
  window.addEventListener('popstate',navigate);
  function disposeMotion(){
    observer?.disconnect();
    motion?.revert();
    smooth?.destroy();smooth=undefined;
    if(tick && window.gsap) gsap.ticker.remove(tick);
    tick=undefined;
  }
  function motionSetup(){
    disposeMotion();
    syncFilm();
    if(reduced.matches || !window.gsap) return;
    if (mouse.matches && window.Lenis) {
      smooth = new Lenis({duration:.76, smoothWheel:true, anchors:false});
      tick = t=>smooth?.raf(1000*t);
      gsap.ticker.add(tick);
      if($('dialog[open]')) smooth.stop();
    }
    motion = gsap.context(()=>{
      if (visible) {
        gsap.from('.hero-copy',{y:24,duration:1.05,ease:'expo.out',clearProps:'transform'});
        gsap.fromTo('.red-word', {clipPath:'inset(-30% 108% -30% -35%)'}, {clipPath:'inset(-30% -45% -30% -35%)',duration:.63,ease:'power3.out',clearProps:'clipPath'});
      }
      observer = new IntersectionObserver(entries=>{
        for(const entry of entries) if(entry.isIntersecting){
          const el=entry.target;
          if(el.getBoundingClientRect().top>40) gsap.from(el,{y:24,opacity:.76,duration:.78,ease:'power3.out',clearProps:'transform,opacity'});
          observer.unobserve(el);
        }
      },{threshold:.04});
      $$('.product-visual img,.product-copy h2,.story-copy,.catalog-title,.paw').forEach(el=>observer.observe(el));
    });
  }
  const visibility = new IntersectionObserver(syncFilm,{threshold:[0,.04,.06]});
  visibility.observe(mainStage);
  reduced.addEventListener('change',()=>{requestedPlay=false;motionSetup()});
  mouse.addEventListener('change',motionSetup);
  document.addEventListener('visibilitychange',syncFilm);
  window.addEventListener('pagehide',()=>{
    hidden=true;
    film.pause();
    disposeMotion();
  });
  window.addEventListener('pageshow',e=>{
    hidden=false;
    if(e.persisted) { motionSetup(); syncFilm(); }
  });

  applyProduct(initialProduct);
  document.addEventListener('DOMContentLoaded',()=>{
    motionSetup();
    const hash=location.hash;
    if(hash==='#qr'){ updateQR(active); show(qr); }
    const point = sections.get(hash);
    if(point){
      moveTo(point);
      const y=window.scrollY;
      document.fonts.ready.then(()=>{
        if(location.hash===hash && Math.abs(window.scrollY-y)<65) moveTo(point);
      });
    }
    if(selectedID && !productAt(selectedID)) show(library);
    entryPending = false;
    syncFilm();
  });
})();

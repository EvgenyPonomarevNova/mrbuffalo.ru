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
  const camera = $('#player');
  const movie = $('#film');
  const backdrop = $('.atmosphere');
  const mainStage = $('#top');
  const library = $('#library');
  const qr = $('#qr');
  const selectors = [$('#gallery'), $('#quick-list')];
  const genitives = ['Виталия','Дениса','Константина','Дмитрия','Владимира','Сергея','Максима','Андрея'];
  const scenes = ['Мейн-кун тянется лапой к подушке', 'Шоколадный кот у кухонного стола', 'Белая кошка уснула на раскрытой книге', 'Светлый котёнок изучает полки', 'Рыжий спаниель на лесной тропе', 'Лабрадор принёс кроссовок', 'Йоркширский терьер со своим мячиком', 'Щенок корги у калитки'];
  const isPlainClick = e => e.button === 0 && !(e.shiftKey || e.ctrlKey || e.altKey || e.metaKey);
  const audienceName = p => (p.audience + (p.detail ? ' ' + p.detail : '')).replace(' и для беременных', ', беременных');
  const fullName = p => audienceName(p) + ' — ' + p.flavor.toLowerCase();
  const group = p => ({'04':'Котята','07':'Мелкие породы','08':'Щенки'})[p.id] || (p.animal === 'cat' ? 'Кошки' : 'Собаки');
  const arrow = $('.store .icon').outerHTML;
  let active, smooth, tick, observer, motion;
  let visible = !location.hash || location.hash === '#top';
  let hidden = false;
  let draftCopy, playerSource;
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
    tile.href = urlOf(p.id);
    tile.dataset.pick = p.id;
    tile.dataset.kind = p.animal;
    tile.setAttribute('aria-label', p.name + ' — ' + fullName(p));
    tile.style.setProperty('--swatch', p.ink);
    tile.style.setProperty('--shade', p.color);
    tile.innerHTML =
      '<span class="tile-head" data-n="' + p.id + '"><img src="' + file('people', p.id+'-sm') + '" loading="lazy" width="300" height="375" alt=""></span>' +
      '<span class="tile-caption"><strong>' + p.short + '</strong>' + arrow + '</span>' +
      '<span class="tile-taste">' + p.flavor + ' · ' + group(p) + '</span>';
    for(const list of selectors) list.append(tile.cloneNode(true));
    qrSelect.add(new Option(p.id + ' · ' + p.short + ' · ' + p.flavor, p.id));
  }

  function applyProduct(p) {
    if(!p || p === active) return;
    finishIntro();
    if (active) active.draft = question.value;
    question.value = p.draft || '';
    active = p;
    const i = products.indexOf(p);
    const text = {...p, genitive: genitives[i], audienceAll:audienceName(p), audienceLower:audienceName(p).toLowerCase(),
      flavorLower: p.flavor.toLowerCase(), story0: p.story[0], story1: p.story[1]};
    root.dataset.product = p.id;
    root.style.setProperty('--mark', p.ink);
    root.style.setProperty('--tone', p.color);
    root.style.setProperty('--light', p.light);
    root.style.setProperty('--progress', ((i+1)/products.length*100) + '%');
    document.title = 'Mr. Buffalo · ' + p.short + ' · ' + fullName(p);
    for (const el of $$('[data-bind]')) setText(el, text[el.dataset.bind]);
    for (const img of $$('[data-photo]')) {
      const key = img.dataset.photo;
      img.alt = key === 'people' ? p.alt : key === 'scenes' ? scenes[i] : 'Mr. Buffalo. ' + fullName(p);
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
  function select(p, atFood, focus) {
    const changed = p !== active;
    const target = atFood ? $('#description') : mainStage;
    const hash = atFood ? '#description' : '';
    if (changed || location.hash !== hash) history.pushState({}, '', urlOf(p.id,hash));
    applyProduct(p);
    moveTo(target, true, focus);
    announcement();
    if (!changed || reduced.matches || !window.gsap) return;
    const images = atFood ? ['.product-visual .pouch', '.product-copy h2','.target'] : ['#portrait','.autograph','.slogan-last .worn'];
    gsap.fromTo(images,{opacity:.5,y:13},{opacity:1,y:0,duration:.52,ease:'power3.out',stagger:.04,overwrite:true,clearProps:'transform,opacity'});
  }
  function step(delta, atFood = false) {
    const i = (products.indexOf(active) + delta + products.length) % products.length;
    select(products[i], atFood, false);
  }

  function syncBackdrop(){
    if (!visible || !panel.hidden || hidden || document.hidden || reduced.matches || $('dialog[open]') || navigator.connection?.saveData) backdrop.pause();
    else if (backdrop.paused) backdrop.play().catch(() => {});
  }
  function show(dialog) {
    if (dialog.open) return;
    intro.pause();
    smooth?.stop();
    dialog.showModal();
    dialog.scrollTop = 0;
    syncBackdrop();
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
      syncBackdrop();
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
    for (const link of library.querySelectorAll('[data-pick]')) {
      link.href=urlOf(link.dataset.pick,atFood?'#description':'');
    }
    show(library);
    library.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }));
  $$('[data-pick]').forEach(a=>a.addEventListener('click',e=>{
    if(!isPlainClick(e)) return;
    e.preventDefault();closeOpen();select(productAt(a.dataset.pick),a.hash === '#description',true);
  }));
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
    }
  });

  // QR arrivals can start a silent story in the first section. This never locks scrolling.
  const intro = $('#intro-film');
  const panel = $('.intro-film');
  const pause = $('.film-pause');
  const stage = $('.stage');
  const filmFor = p => file('films',p.id + (matchMedia('(orientation:portrait)').matches ? '-tall' : ''),'mp4');
  function finishIntro(focus = false){
    if(!intro.hasAttribute('src')) return;
    const wasInside=panel.contains(document.activeElement);
    intro.pause();
    intro.removeAttribute('src');
    intro.load();
    panel.hidden=true;
    stage.inert=false;
    if((focus || wasInside) && window.scrollY<80) $('.watch').focus({preventScroll:true});
    syncBackdrop();
  }
  function startIntro(){
    if (!viaFrontQR || reduced.matches || navigator.connection?.saveData || window.scrollY>80) return;
    intro.muted=true;
    intro.src=filmFor(active);
    intro.setAttribute('aria-label',active.name+'. '+active.quote);
    intro.play().catch(()=>finishIntro());
  }
  intro.addEventListener('playing',()=>{
    if(!intro.hasAttribute('src')) return;
    if(window.scrollY>100 || $('dialog[open]')) {finishIntro();return}
    stage.inert=true;
    panel.hidden=false;
    syncBackdrop();
  });
  for(const event of ['play','pause'])intro.addEventListener(event,()=>{
    pause.classList.toggle('paused',intro.paused);
    pause.setAttribute('aria-label',intro.paused?'Продолжить':'Пауза');
  });
  intro.addEventListener('timeupdate',()=>{
    if(intro.duration) $('.film-strip').style.transform='scaleX('+(intro.currentTime/intro.duration)+')';
  });
  function flipPlayback(){
    if(intro.paused)intro.play().catch(()=>finishIntro());
    else intro.pause();
  }
  pause.addEventListener('click',flipPlayback);
  intro.addEventListener('click',flipPlayback);
  $('.film-finish').addEventListener('click',()=>finishIntro(true));
  $('.film-bottom a').addEventListener('click',()=>finishIntro());
  intro.addEventListener('ended',()=>finishIntro());
  intro.addEventListener('error',()=>finishIntro());
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden&&!$('dialog[open]'))finishIntro(true);
  });

  function openFilm(brand = false) {
    const label = brand ? 'Ролик Mr. Buffalo' : active.name + '. ' + active.quote;
    setText($('#film-label'), label);
    movie.setAttribute('aria-label',label);
    movie.hidden = false;
    $('.movie-error').hidden = true;
    movie.poster = brand ? 'assets/hero-film-poster.webp' : file('scenes',active.id);
    movie.setAttribute('aria-describedby',brand ? 'film-label' : 'story');
    playerSource = brand ? 'assets/hero-brand-film.mp4' : filmFor(active);
    movie.src = playerSource;
    show(camera);
    movie.play().catch(()=>{ /* Native controls stay available when autoplay is blocked. */ });
  }
  movie.addEventListener('error',()=>{
    if (!playerSource || !camera.open) return;
    movie.hidden = true;
    $('.movie-error').hidden = false;
  });
  $$('[data-watch]').forEach(el=>el.addEventListener('click',e=>{
    if(!isPlainClick(e))return;
    e.preventDefault();openFilm();
  }));
  $('#brand-film').addEventListener('click',()=>openFilm(true));
  camera.addEventListener('close',()=>{
    playerSource = '';
    movie.pause();movie.removeAttribute('src');movie.removeAttribute('poster');movie.load();
  });
  $('[data-read]').addEventListener('click',closeOpen);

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
      if(draftCopy===copy) setText($('#result'),'Вопрос и название корма скопированы. Откройте сайт бренда и вставьте текст в форму «Напишите нам».');
    } catch {
      if(draftCopy!==copy) return;
      question.focus();question.select();
      setText($('#result'),'Выделили текст вопроса. Скопируйте его вручную и вставьте в форму «Напишите нам» на сайте бренда.');
    }
  });

  const sections = new Map($$('main [id][tabindex="-1"]').map(el=>['#'+el.id,el]));
  function navigate(){
    finishIntro();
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
    if (a.matches('[data-library],[data-qr],[data-watch]')) return;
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
    if(reduced.matches) finishIntro();
    syncBackdrop();
    if(reduced.matches || !window.gsap) return;
    if (mouse.matches && window.Lenis) {
      smooth = new Lenis({duration:.76, smoothWheel:true, anchors:false});
      tick = t=>smooth?.raf(1000*t);
      gsap.ticker.add(tick);
      if($('dialog[open]')) smooth.stop();
    }
    motion = gsap.context(()=>{
      if (visible) {
        gsap.from('.slogan-top,.slogan-last,.watch-row',{y:16,stagger:.07,duration:.8,ease:'power3.out',clearProps:'opacity,transform'});
        gsap.from('.cover-stores',{y:12,stagger:.06,duration:.76,ease:'power3.out',clearProps:'transform'});
      }
      observer = new IntersectionObserver(entries=>{
        for(const entry of entries) if(entry.isIntersecting){
          const el=entry.target;
          if(el.getBoundingClientRect().top>40) gsap.from(el,{y:24,opacity:.76,duration:.78,ease:'power3.out',clearProps:'transform,opacity'});
          observer.unobserve(el);
        }
      },{threshold:.04});
      $$('.product-visual img,.product-copy h2,.story-copy,.catalog-title,.feedback-grid').forEach(el=>observer.observe(el));
    });
  }
  const visibility = new IntersectionObserver(entries=>{
    visible = entries[0].intersectionRatio >= .04;
    if(entries[0].intersectionRatio<.48) finishIntro();
    syncBackdrop();
  },{threshold:[0,.04,.48]});
  visibility.observe(mainStage);
  reduced.addEventListener('change',motionSetup);
  mouse.addEventListener('change',motionSetup);
  document.addEventListener('visibilitychange',()=>{
    syncBackdrop();
    if(document.hidden) {movie.pause();intro.pause()}
  });
  window.addEventListener('pagehide',()=>{
    hidden=true;
    finishIntro();
    movie.pause();
    backdrop.pause();
    disposeMotion();
  });
  window.addEventListener('pageshow',e=>{
    hidden=false;
    if(e.persisted) { motionSetup(); syncBackdrop(); }
  });

  applyProduct(initialProduct);
  document.addEventListener('DOMContentLoaded',()=>{
    startIntro();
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
  });
})();

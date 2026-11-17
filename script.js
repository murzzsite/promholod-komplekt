const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/PYLPGWW2L3';

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1).replace('.', ',');
  const T0 = 9.4, T1 = -18;

  $('year').textContent = new Date().getFullYear();

  /* шапка */
  const header = $('header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* маска телефона не нужна: поле принимает телефон или ник Telegram */

  /* симптомы */
  const panels = [0, 1, 2].map(i => $('sym' + i));
  const probSelect = $('probSelect');
  let curSym = 0;
  document.querySelectorAll('#pills [data-pill-item]').forEach(b => b.addEventListener('click', () => {
    curSym = +b.dataset.k;
    panels.forEach((p, i) => { p.hidden = i !== curSym; });
  }));
  $('symGo').addEventListener('click', () => {
    const map = [0, 1, 2];
    if (probSelect) probSelect.selectedIndex = map[curSym];
  });

  /* форма */
  const form = $('leadForm'), note = $('formNote');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.querySelector('span') || btn;
    const orig = label.textContent;
    const payload = {};
    new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    if (!payload.name || !payload.phone) { note.textContent = 'Заполните имя и телефон или Telegram'; return; }
    if (!form.consent.checked) { note.textContent = 'Нужно согласие на обработку данных'; return; }
    delete payload.consent;
    btn.disabled = true; label.textContent = 'Отправляем…'; note.textContent = '';
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      label.textContent = 'Заявка отправлена';
      note.textContent = 'Спасибо! Мы свяжемся с вами и согласуем время выезда инженера.';
      form.reset();
    } catch (err) {
      console.error(err);
      label.textContent = 'Ошибка, попробуйте ещё раз';
      note.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз через минуту.';
    } finally {
      setTimeout(() => { label.textContent = orig; btn.disabled = false; }, 3500);
    }
  });

  /* ---------- анимации ---------- */
  const ctrl = $('ctrl'), hT = $('hT'), hS = $('hS'), rows = [...document.querySelectorAll('#hList li')];
  const sPanel = document.querySelector('.story__panel'), sT = $('sT'), sS = $('sS');
  const nodes = [...document.querySelectorAll('.node')];
  const staticState = () => document.documentElement.classList.add('static');

  if (reduce || !window.gsap || !window.ScrollTrigger) { staticState(); return; }

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* hero: табло возвращается на режим */
  const H = { p: 0 };
  const paintHero = () => {
    const t = T0 + (T1 - T0) * H.p;
    hT.textContent = T(t);
    const alarm = t > 2;
    ctrl.classList.toggle('is-alarm', alarm);
    ctrl.classList.toggle('is-ok', !alarm);
    hS.textContent = H.p >= .999 ? 'В норме' : alarm ? 'Тревога: выше нормы' : 'Выходит на режим';
    rows.forEach((li, i) => {
      const done = H.p >= .3 + i * .22;
      li.classList.toggle('is-wait', !done);
      li.querySelector('em').textContent = done ? 'в норме' : 'проверка';
    });
  };
  paintHero();
  gsap.to(H, { p: 1, duration: 3.4, delay: .9, ease: 'power2.inOut', onUpdate: paintHero });

  /* заголовки в масках */
  document.querySelectorAll('h2.mask').forEach(h => {
    const t = h.textContent; h.setAttribute('aria-label', t);
    h.innerHTML = `<span class="ln" aria-hidden="true"><i>${t}</i></span>`;
    gsap.from(h.querySelector('i'), { yPercent: 110, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* манифест по словам */
  const m = $('manifest'), words = m.textContent.trim().split(/\s+/);
  m.setAttribute('aria-label', m.textContent.trim());
  m.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  gsap.to('#manifest .w', { opacity: 1, ease: 'none', stagger: .12, scrollTrigger: { trigger: m, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* сцена контура */
  const path = $('cBase'), fill = $('cFill'), dot = $('cDot'), len = path.getTotalLength();
  const S = { p: 0 };
  const stAt = p => p >= .999 ? 'Камера на режиме' : p < .5 ? 'Тревога: выше нормы' : 'Выходит на режим';
  const paintScene = () => {
    const pt = path.getPointAtLength(S.p * len);
    dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    fill.style.strokeDashoffset = 1 - S.p;
    const t = T0 + (T1 - T0) * S.p;
    sT.textContent = T(t);
    sS.textContent = stAt(S.p);
    sPanel.classList.toggle('is-alarm', S.p < .5);
    const idx = Math.round(S.p * 4);
    nodes.forEach((n, i) => n.classList.toggle('on', i === idx));
  };
  paintScene();
  gsap.set('.cap', { opacity: 0, y: 24 });
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.story', start: 'top top', end: '+=420%', pin: '.story__pin', scrub: .6, anticipatePin: 1 } });
  tl.to(S, { p: 1, duration: 4, onUpdate: paintScene }, 0).to('#sBar', { scaleX: 1, duration: 4 }, 0);
  for (let i = 0; i < 5; i++) {
    tl.to(`.cap[data-i="${i}"]`, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' }, i === 0 ? 0 : i - .25);
    if (i < 4) tl.to(`.cap[data-i="${i}"]`, { opacity: 0, y: -24, duration: .25, ease: 'power2.in' }, i + .72);
  }
  tl.to({}, { duration: .4 });

  /* процесс: линия заполняется по скроллу */
  gsap.fromTo('#procBar', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.proc', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  gsap.from('.proc__list li', { opacity: 0, y: 28, duration: .9, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.proc__list', start: 'top 80%' } });

  /* счётчики */
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, o = { v: 0 };
    const f = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ');
    gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = f(o.v); }, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* бегущая строка */
  const mq = $('marq'); let x = 0;
  gsap.ticker.add(() => {
    x -= .6 + Math.abs(lenis.velocity) * .35;
    const half = mq.scrollWidth / 2; if (-x >= half) x += half;
    mq.style.transform = `translate3d(${x}px,0,0)`;
  });
})();

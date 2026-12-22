/* Carte des lieux : la fenêtre s'ouvre toute seule de ville en ville, s'arrête au survol, au clic ou au clavier. */
(function () {
  var m = document.querySelector('.mm'); if (!m) return;
  var map = m.querySelector('.mm__map'), base = map.querySelector('img'), links = [].slice.call(m.querySelectorAll('.mm__list a'));
  var city = m.querySelector('.mm__city'), name = m.querySelector('.mm__name'), stop = m.querySelector('.mm__stop');
  var en = document.documentElement.lang === 'en', reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var lens = document.createElement('span'), pic = document.createElement('img'), dots = [], cur = -1, timer = null, tok = 0;
  lens.className = 'mm__lens'; lens.setAttribute('aria-hidden', 'true'); pic.alt = ''; lens.appendChild(pic); map.appendChild(lens);

  function place(i) {
    var a = links[i], W = map.clientWidth, H = map.clientHeight, D = lens.offsetWidth;
    var x = a.dataset.x / 100 * W, y = base.offsetTop + a.dataset.y / 100 * base.offsetHeight;
    var l = Math.max(0, Math.min(W - D, x - D / 2)), t = Math.max(0, Math.min(H - D, y - D / 2));
    lens.style.setProperty('--x', l + 'px'); lens.style.setProperty('--y', t + 'px');
    lens.style.setProperty('--ox', (x - l) + 'px'); lens.style.setProperty('--oy', (y - t) + 'px');
  }
  function spots() {
    links.forEach(function (a, i) { dots[i].style.left = a.dataset.x + '%'; dots[i].style.top = (base.offsetTop + a.dataset.y / 100 * base.offsetHeight) + 'px'; });
    if (cur > -1) place(cur);
  }
  function show(i) {
    if (i === cur) return;
    cur = i; var t = ++tok, a = links[i];
    lens.classList.remove('on');
    links.forEach(function (l, k) { l.classList.toggle('on', k === i); dots[k].classList.toggle('on', k === i); });
    city.textContent = a.dataset.ville; name.textContent = a.dataset.nom;
    if (!a.dataset.photo) { cur = i; return; }
    var im = new Image(); im.onload = function () { setTimeout(function () { if (t !== tok) return; pic.src = im.src; place(i); void lens.offsetWidth; lens.classList.add('on'); }, reduce ? 0 : 260); };
    im.src = a.dataset.photo;
  }
  function play() { if (timer || reduce || stop.dataset.off) return; timer = setInterval(function () { show((cur + 1) % links.length); }, 3400); }
  function pause() { clearInterval(timer); timer = null; }

  links.forEach(function (a, i) {
    var d = document.createElement('button'); d.type = 'button'; d.className = 'mm__dot'; d.tabIndex = -1; d.setAttribute('aria-hidden', 'true');
    d.addEventListener('click', function () { pause(); show(i); }); d.addEventListener('mouseenter', function () { show(i); });
    map.appendChild(d); dots.push(d);
    a.addEventListener('mouseenter', function () { show(i); }); a.addEventListener('focus', function () { show(i); });
  });
  stop.hidden = false;
  stop.addEventListener('click', function () {
    if (stop.dataset.off) { delete stop.dataset.off; stop.textContent = en ? 'Pause' : 'Pause'; play(); }
    else { stop.dataset.off = '1'; stop.textContent = en ? 'Play' : 'Relancer'; pause(); }
  });
  m.addEventListener('mouseenter', pause); m.addEventListener('mouseleave', play);
  m.addEventListener('focusin', pause); m.addEventListener('focusout', play);
  addEventListener('resize', spots);
  if (base.complete) spots(); else base.addEventListener('load', spots);
  var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { if (cur < 0) show(0); play(); } else pause(); }, { threshold: .25 });
  io.observe(map);
})();

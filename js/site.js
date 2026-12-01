/* ramalunin.com, refresh 2026-11 (A balanced, v18). Runtime ported from the approved preview,
   plus the original site's REACTIVE reveals, TILT, HERO PARALLAX and CURSOR + MAGNETIC blocks (index.html @ 5101836). */
(function(){
  var site = document.getElementById("site");
  var reduceM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* strips: constant speed (~34 px/s) */
  function speed(){ site.querySelectorAll(".strip .track").forEach(function(t){ var w = t.scrollWidth/2, pps = parseFloat(t.closest(".strip").dataset.pps) || 34; if (w > 0) t.style.setProperty("--dur", (w/pps).toFixed(1)+"s"); }); }
  speed(); window.addEventListener("resize", speed, {passive:true});

  /* posters: set just before a video comes near the screen (saves ~1 MB on first load) */
  (function(){
    var pv = site.querySelectorAll("video[data-poster]");
    function show(v){ if (v.dataset.poster && !v.getAttribute("poster")) v.setAttribute("poster", v.dataset.poster); }
    if (!("IntersectionObserver" in window)){ pv.forEach(show); return; }
    var po = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ show(e.target); po.unobserve(e.target); } }); }, { rootMargin: "900px 600px" });
    pv.forEach(function(v){ po.observe(v); });
  })();

  /* every loop loads and plays only while on screen, staggered */
  var vObs = [];
  function arm(){
    vObs.forEach(function(o){ o.disconnect(); }); vObs = [];
    if (!("IntersectionObserver" in window)) return;
    site.querySelectorAll("video.lz").forEach(function(v, i){
      if (v.closest("[hidden]")) return;
      if (v.dataset.desk && window.innerWidth < 700) return; /* phone: strip tiles stay as poster stills */
      var timer = null, delay = (i % 6) * 120;
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){
        if (e.isIntersecting){
          if (reduceM) return; /* reduced motion: posters only */
          if (document.body.classList.contains("lb-open")) return; /* lightbox open: background stays paused */
          if (!v.src){ v.src = (v.dataset.srcSm && window.innerWidth < 700) ? v.dataset.srcSm : v.dataset.src; }
          clearTimeout(timer); timer = setTimeout(function(){ var p = v.play(); if (p && p.catch) p.catch(function(){}); }, delay);
        } else { clearTimeout(timer); v.pause(); }
      }); }, { rootMargin: "200px 0px", threshold: 0.01 });
      io.observe(v); vObs.push(io);
    });
  }
  /* loops start right after the page has loaded, so first paint is the posters (faster LCP) */
  if (document.readyState === "complete") arm(); else window.addEventListener("load", function(){ setTimeout(arm, 150); });

  /* counters count up once on view (final value at rest) */
  if (!reduceM && "IntersectionObserver" in window){
    site.querySelectorAll(".cnt").forEach(function(el){
      var target = el.textContent, m = target.match(/^([\d,]+)(.*)$/); if (!m) return;
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){
        io.disconnect();
        var n = parseInt(m[1].replace(/,/g,""),10), t0 = performance.now();
        (function f(t){ var k=Math.min(1,(t-t0)/1500), e2=1-Math.pow(1-k,3); el.textContent = Math.round(n*e2).toLocaleString("en-US")+m[2]; if (k<1) requestAnimationFrame(f); else el.textContent = target; })(t0);
      } }); }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* portrait: colour at the top, grey once ~70% of the hero has scrolled away (opacity only) */
  var fr = site.querySelector("[data-fade]");
  var hero = fr && fr.closest(".hero"), col = fr && fr.querySelector("img.col"), queued = false;
  function update(){
    queued = false; if (!hero) return;
    var h = hero.getBoundingClientRect();
    var p = reduceM ? 0 : Math.min(1, Math.max(0, (0 - h.top) / (h.height * 0.7)));
    col.style.setProperty("--col", (Math.round((1-p)*100)/100));
  }
  if (hero){ window.addEventListener("scroll", function(){ if (!queued){ queued = true; requestAnimationFrame(update); } }, {passive:true}); update(); }

  /* phone menu */
  var menu = site.querySelector(".nav .menu"), lk = site.querySelector(".nav .lk");
  if (menu && lk){
    menu.addEventListener("click", function(){ var o = lk.classList.toggle("open"); menu.setAttribute("aria-expanded", o); });
    lk.addEventListener("click", function(e){ if (e.target.closest("a")){ lk.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); } });
  }

  /* All work filter: hides cards, keeps the date order */
  var wk = site.querySelector(".wk");
  function showWork(f, client){
    var all = (f==="all" && !client);
    wk.classList.toggle("all", all);
    site.querySelectorAll(".filters button").forEach(function(x){ x.setAttribute("aria-pressed", !client && x.dataset.f===f); });
    site.querySelectorAll(".wk .card.cl").forEach(function(c){ c.hidden = !all; });
    site.querySelectorAll(".wk .card.pc").forEach(function(c){ c.hidden = all || !(client ? c.dataset.client===client : (" "+c.dataset.cat+" ").indexOf(" "+f+" ")>=0); });
    arm();
  }
  if (wk){
    site.querySelectorAll(".filters button").forEach(function(b){ b.addEventListener("click", function(){ showWork(b.dataset.f); }); });
    site.querySelectorAll("button.seeall").forEach(function(b){ b.addEventListener("click", function(){ showWork("", b.dataset.client); var t=site.querySelector(".filters"); if(t) window.scrollTo({top: t.getBoundingClientRect().top + window.scrollY - 20, behavior: reduceM ? "auto" : "smooth"}); }); });
  }

  /* All work: full-video lightbox with sound (Rama 11-30). Sources load only on open, never preloaded. */
  var lb = document.querySelector(".lb");
  if (lb){
    var stage = lb.querySelector(".lb-stage"), cap = lb.querySelector(".lb-cap"), bx = lb.querySelector(".lb-x"),
        bp = lb.querySelector(".lb-prev"), bn = lb.querySelector(".lb-next"), group = [], idx = 0, opener = null;
    function show(i){
      idx = (i + group.length) % group.length;
      var t = group[idx], src = t.dataset.full, o = t.dataset.o, st = parseFloat(t.dataset.t) || 0, card = t.closest(".card");
      stage.className = "lb-stage " + o; stage.innerHTML = "";
      if (/^yts?:/.test(src)){
        var id = src.split(":")[1], f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&playsinline=1&modestbranding=1" + (st ? "&start=" + Math.floor(st) : "");
        f.title = "Video player"; f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture"; f.setAttribute("allowfullscreen", "");
        stage.appendChild(f);
      } else {
        var v = document.createElement("video");
        v.src = st ? src + "#t=" + st : src; if (st) v.addEventListener("loadedmetadata", function(){ if (v.currentTime < st - 0.5) v.currentTime = st; }, { once: true }); v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = "auto";
        var lp = t.querySelector("video"); var lpp = lp && (lp.getAttribute("poster") || lp.dataset.poster); if (lpp) v.poster = lpp;
        stage.appendChild(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function(){});
      }
      var name = card ? card.querySelector(".cap b").textContent : "";
      cap.textContent = name + (group.length > 1 ? "  ·  " + (idx + 1) + " / " + group.length : "");
      bp.hidden = bn.hidden = group.length < 2;
    }
    function open(t){
      opener = t; group = [].slice.call(t.closest(".wmedia").querySelectorAll(".tile"));
      document.body.classList.add("lb-open");
      site.querySelectorAll("video.lz").forEach(function(v){ v.pause(); });
      lb.hidden = false; show(group.indexOf(t)); bx.focus();
    }
    function close(){
      stage.innerHTML = ""; lb.hidden = true; document.body.classList.remove("lb-open");
      arm(); if (opener) opener.focus();
    }
    site.addEventListener("click", function(e){ var t = e.target.closest(".wmedia .tile"); if (t) open(t); });
    site.addEventListener("keydown", function(e){ var t = e.target.closest && e.target.closest(".wmedia .tile"); if (t && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); open(t); } });
    bx.addEventListener("click", close);
    bp.addEventListener("click", function(){ show(idx - 1); });
    bn.addEventListener("click", function(){ show(idx + 1); });
    lb.addEventListener("click", function(e){ if (e.target === lb) close(); });
    document.addEventListener("keydown", function(e){
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && group.length > 1) show(idx - 1);
      else if (e.key === "ArrowRight" && group.length > 1) show(idx + 1);
      else if (e.key === "Tab"){ /* keep focus inside the dialog */
        var f = [].slice.call(lb.querySelectorAll("button:not([hidden]), iframe, video")), a = document.activeElement;
        if (!f.length) return; var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && a === first){ e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last){ e.preventDefault(); first.focus(); }
      }
    });
    var tx = null; /* swipe to the next video in the same card */
    lb.addEventListener("touchstart", function(e){ tx = e.touches[0].clientX; }, {passive:true});
    lb.addEventListener("touchend", function(e){ if (tx === null || group.length < 2) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 60) show(idx + (dx < 0 ? 1 : -1)); }, {passive:true});
  }

  /* contact form: stay on the page (Formspree AJAX), fall back to a normal POST */
  var form = site.querySelector("form.frm");
  if (form && window.fetch && window.FormData){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var btn = form.querySelector(".send"); btn.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { "Accept": "application/json" } })
        .then(function(r){ if (!r.ok) throw 0; form.innerHTML = '<p class="ok">Thanks, your message is on its way. I respond within 24 hours.</p>'; })
        .catch(function(){ btn.disabled = false; form.submit(); });
    });
  }

  /* ===== from the original site ===== */

  /* REACTIVE: scroll reveals */
  if (!reduceM && "IntersectionObserver" in window){
    var revealObs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
    }, { threshold: 0.12 });
    site.querySelectorAll('.whead, .wgrid > .card, .more .it, .about, .svc .tiles > div, .svc .stats, .contact, .quote p, .quote span, .wk .card, .wcta').forEach(function(el, i){
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 0.08 + 's';
      revealObs.observe(el);
    });
  }

  /* TILT: the hero photo follows the cursor */
  var tiltFrame = site.querySelector('.hero .pic');
  if (tiltFrame && !reduceM){
    document.addEventListener('mousemove', function(e){
      var r = tiltFrame.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var ox = (e.clientX - cx) / (window.innerWidth / 2);
      var oy = (e.clientY - cy) / (window.innerHeight / 2);
      tiltFrame.style.transform = 'rotateX(' + (oy * -8) + 'deg) rotateY(' + (ox * 8) + 'deg) scale(1.01)';
    });
    document.addEventListener('mouseleave', function(){
      tiltFrame.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    });
    window.addEventListener('scroll', function(){
      if (tiltFrame.getBoundingClientRect().bottom < 0) {
        tiltFrame.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      }
    }, { passive: true });
  }

  /* HERO PARALLAX: the photo drifts down slower than the page */
  var heroImgWrap = site.querySelector('.hero .pic-wrap');
  if (heroImgWrap && !reduceM){
    window.addEventListener('scroll', function(){
      heroImgWrap.style.transform = 'translateY(' + (window.scrollY * 0.15) + 'px)';
    }, { passive: true });
  }

  /* CURSOR + MAGNETIC */
  if (window.matchMedia('(pointer: fine)').matches) {
    var cursorDot = document.createElement('div');
    cursorDot.className = 'cursor-dot';
    document.body.appendChild(cursorDot);
    /* added 2026-11: ring that follows the dot (not blended), visible over any footage */
    var cursorRing = document.createElement('div');
    cursorRing.className = 'cursor-ring';
    cursorRing.style.opacity = '0';
    document.body.appendChild(cursorRing);
    var both = [cursorDot, cursorRing];
    cursorDot.style.opacity = '0';

    document.addEventListener('mousemove', function(e){
      both.forEach(function(d){ d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; d.style.opacity = '1'; });
    });
    document.addEventListener('mouseleave', function(){ both.forEach(function(d){ d.style.opacity = '0'; }); });
    document.addEventListener('mouseenter', function(){ both.forEach(function(d){ d.style.opacity = '1'; }); });

    document.querySelectorAll('a, button').forEach(function(el){
      el.addEventListener('mouseenter', function(){ both.forEach(function(d){ d.classList.add('expanded'); }); });
      el.addEventListener('mouseleave', function(){ both.forEach(function(d){ d.classList.remove('expanded'); }); });
    });

    document.querySelectorAll('.ctas > a, .frm .send').forEach(function(btn){
      btn.style.transition = 'background 0.2s, transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
      btn.addEventListener('mousemove', function(e){
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.35;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        btn.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      });
      btn.addEventListener('mouseleave', function(){
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }
})();

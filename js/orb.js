/* /orb page: WebGL orb hero, scroll-revealed hook, a video travelling through the system diagram.
   No libraries. Noise: 3D simplex noise by Ian McEwan, Ashima Arts (MIT License, github.com/ashima/webgl-noise).
   Reduced motion: one static frame, all stages shown, nothing moves. */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHONE = window.matchMedia('(max-width: 760px)').matches;
  var root = document.documentElement;
  if (RM) root.classList.add('orb-rm');

  /* ---------------- WebGL orb ---------------- */
  var canvas = document.querySelector('.orb-gl');
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 }, scrollP = 0, heroVisible = true;

  function startOrb() {
    if (!canvas) return;
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return; /* CSS orb underneath stays */
    var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var FS = [
      'precision highp float;',
      'uniform vec2 uRes;uniform float uT;uniform vec2 uM;uniform float uS;uniform float uSpk;',
      /* Ashima simplex noise (MIT) */
      'vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}',
      'vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}',
      'float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);',
      'vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;',
      'vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;',
      'i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));',
      'float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);',
      'vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);',
      'vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;',
      'vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);',
      'vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;',
      'vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;',
      'return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}',
      'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'void main(){',
      ' vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);',
      ' float breathe=1.+.035*sin(uT*1.25);',
      ' float R=.30*breathe*(1.-.12*uS);',
      ' uv-=uM*.035;',                                   /* the orb leans toward the cursor */
      ' float a=atan(uv.y,uv.x);float r=length(uv);',
      ' float edge=R+.0065*snoise(vec3(cos(a)*1.3,sin(a)*1.3,uT*.3))+.0025*snoise(vec3(cos(a)*3.,sin(a)*3.,uT*.5));',
      ' vec3 col=vec3(0.);float alpha=0.;',
      ' if(r<edge){',
      '  vec2 q=uv/edge;float z=sqrt(max(0.,1.-dot(q,q)));vec3 n=normalize(vec3(q,z));',
      '  vec3 L=normalize(vec3(uM*.9+vec2(-.35,.45),.85));',
      '  float diff=max(dot(n,L),0.);float spec=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),28.);',
      '  float swirl=snoise(vec3(n.xy*2.2+uT*.08,uT*.22))*.5+.5;',
      '  vec3 deep=vec3(.015,.11,.045),mid=vec3(.06,.62,.24),hi=vec3(.55,1.,.7);',
      '  col=mix(deep,mid,diff*.85+swirl*.25);col=mix(col,hi,pow(diff,6.)*.8);col+=spec*.9;',
      '  float fres=pow(1.-z,2.5);col+=vec3(.1,.85,.35)*fres*(.7+.6*uS);',
      '  alpha=smoothstep(edge+.002,edge-.009,r);',
      ' }',
      ' float halo=exp(-max(r-edge,0.)*9.)*(.55+.35*uS)*(1.-step(r,edge-.004));',
      ' col+=vec3(.1,.79,.29)*halo;alpha=max(alpha,halo*.9);',
      /* sparkles: a sparse hashed field that drifts outward */
      ' vec2 g=uv*uSpk;vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id);',
      ' if(h>.93&&r>edge*1.05){vec2 o=vec2(hash(id+3.1),hash(id+7.7))-.5;float d=length(f-o*.6);',
      '  float tw=.5+.5*sin(uT*(1.+h*2.)+h*40.);float sp=smoothstep(.06,0.,d)*tw*exp(-(r-edge)*3.2);',
      '  col+=vec3(.55,1.,.7)*sp;alpha=max(alpha,sp);}',
      ' gl_FragColor=vec4(col*alpha,alpha);',
      '}'].join('\n');
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); }
    catch (e) { return; }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes', 'uT', 'uM', 'uS', 'uSpk'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var dprCap = PHONE ? 1.25 : 1.5;
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height);
    }
    size(); window.addEventListener('resize', size, { passive: true });
    var t0 = performance.now(), running = false, shown = false;
    function frame(now) {
      if (!running) return;
      /* spring-ish follow: the orb eases toward the cursor instead of snapping to it */
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uT, (now - t0) / 1000);
      gl.uniform2f(U.uM, mouse.x, mouse.y); gl.uniform1f(U.uS, scrollP); gl.uniform1f(U.uSpk, PHONE ? 9 : 14);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; canvas.classList.add('on'); }
      if (RM) { running = false; return; }
      requestAnimationFrame(frame);
    }
    function play() { if (!running && heroVisible && !document.hidden) { running = true; requestAnimationFrame(frame); } }
    function pause() { running = false; }
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; heroVisible ? play() : pause(); }).observe(canvas);
    document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
    play();
  }
  if (!RM) window.addEventListener('pointermove', function (e) {
    mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = -(e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------------- scroll: hero hook + story ---------------- */
  var hero = document.querySelector('.orb-hero'), words = [].slice.call(document.querySelectorAll('.orb-hook .w'));
  var story = document.querySelector('.orb-story'), stages = [].slice.call(document.querySelectorAll('.st-copy'));
  var nodes = [].slice.call(document.querySelectorAll('.st-node')), tokA = document.querySelector('.tok-a'), tokB = document.querySelector('.tok-b');
  var pathA = document.querySelector('.path-a'), pathB = document.querySelector('.path-b'), trailA = document.querySelector('.trail-a'), trailB = document.querySelector('.trail-b');
  var loops = document.querySelector('.st-loops');
  /* posters for the publish loops load only when the story gets near (keeps the first load light) */
  if (loops) new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { ob.disconnect();
    [].forEach.call(loops.querySelectorAll('video[data-poster]'), function (v) { v.poster = v.getAttribute('data-poster'); }); } },
    { rootMargin: '600px 0px' }).observe(story || loops);
  var lenA = pathA ? pathA.getTotalLength() : 0, lenB = pathB ? pathB.getTotalLength() : 0;
  /* stage thresholds on the story's scroll progress: idea, leads, QA, review, publish */
  var TH = [0, 0.16, 0.46, 0.64, 0.82];
  var current = -1;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function progress(el) { var r = el.getBoundingClientRect(); var span = r.height - innerHeight; return span > 0 ? clamp(-r.top / span) : 0; }
  /* The token's position along the main path for a story progress p (idea at 0, QA at .55 of the path, review .78, publish 1) */
  function fracAtX(x) { var lo = 0, hi = 1; for (var i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (pathA.getPointAtLength(lenA * m).x < x) lo = m; else hi = m; } return lo; }
  var fQA = pathA ? fracAtX(620) : 0.55, fRev = pathA ? fracAtX(800) : 0.78;
  var KEYS = [[0, 0], [0.16, 0.03], [0.46, fQA], [0.64, fRev], [0.82, 1], [1, 1]];
  function along(p) { for (var i = 1; i < KEYS.length; i++) if (p <= KEYS[i][0]) { var a = KEYS[i - 1], b = KEYS[i], k = (p - a[0]) / ((b[0] - a[0]) || 1);
    k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; return a[1] + (b[1] - a[1]) * k; } return 1; }
  function place(tok, path, len, f) { var pt = path.getPointAtLength(len * f); tok.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + (pt.y - 34).toFixed(1) + ')'); }
  var stN = document.querySelector('.st-n'), bars = [].slice.call(document.querySelectorAll('.st-bars i'));
  function setStage(i) {
    if (i === current) return; current = i;
    if (stN) stN.textContent = (i + 1) + ' / 5';
    bars.forEach(function (b, k) { b.classList.toggle('on', k <= i); });
    stages.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    nodes.forEach(function (n) { var k = +n.getAttribute('data-k'); n.classList.toggle('lit', k <= i); n.classList.toggle('now', k === i); });
    if (i === 4 && loops && !loops.dataset.ld && !RM) { loops.dataset.ld = 1;
      [].forEach.call(loops.querySelectorAll('video[data-src]'), function (v) { v.src = v.getAttribute('data-src'); v.play && v.play().catch(function () {}); }); }
    if (loops) loops.classList.toggle('on', i === 4);
  }
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (hero) { var hp = progress(hero); scrollP = hp;
      var n = words.length; words.forEach(function (w, k) { w.style.opacity = RM ? 1 : (0.45 + 0.55 * clamp(hp * 1.6 * n - k)).toFixed(3); }); }
    if (story && pathA && !PHONE) {
      var p = progress(story), f = along(p);
      place(tokA, pathA, lenA, f);
      /* the UI lead travels its own branch in parallel, then merges into QA */
      place(tokB, pathB, lenB, clamp(f / fQA));
      tokB.style.opacity = f > 0.02 && f < fQA + 0.005 ? 1 : 0;
      trailA.style.strokeDashoffset = (lenA * (1 - f)).toFixed(1);
      trailB.style.strokeDashoffset = (lenB * (1 - clamp(f / fQA))).toFixed(1);
      var s = 0; for (var i = 0; i < TH.length; i++) if (p >= TH[i]) s = i; setStage(s);
      story.classList.toggle('st-done', p > 0.97);
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  /* the 'Scroll to follow' hint pulses whenever the visitor is not actively scrolling */
  var scrT; window.addEventListener('scroll', function () { if (!story) return; story.classList.add('st-scrolling'); clearTimeout(scrT);
    scrT = setTimeout(function () { story.classList.remove('st-scrolling'); }, 1200); }, { passive: true });

  if (RM && PHONE) {
    words.forEach(function (w) { w.style.opacity = 1; });
    root.classList.add('orb-static'); setStage(4);
  } else if (PHONE) {
    /* phones: no pinning. Each stage card reveals as it enters; loops load when publish is near */
    root.classList.add('orb-phone');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on');
      if (e.target.classList.contains('st-pub') && loops && !loops.dataset.ld) { loops.dataset.ld = 1; loops.classList.add('on');
        [].forEach.call(loops.querySelectorAll('video[data-src]'), function (v) { v.src = v.getAttribute('data-src'); v.play && v.play().catch(function () {}); }); } } }); },
      { rootMargin: '0px 0px -15% 0px' });
    stages.forEach(function (s) { io.observe(s); });
    window.addEventListener('scroll', req, { passive: true }); onScroll();
  } else {
    if (trailA) { trailA.style.strokeDasharray = lenA; trailB.style.strokeDasharray = lenB; }
    window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req, { passive: true }); onScroll();
  }
  /* ---------------- Today / With the Orb ---------------- */
  root.classList.add('mode-orb');
  var tog = [].slice.call(document.querySelectorAll('.st-tog button')), labels = [].slice.call(document.querySelectorAll('.st-svg text[data-today]'));
  tog.forEach(function (b) { b.addEventListener('click', function () {
    var m = b.getAttribute('data-mode');
    root.classList.toggle('mode-today', m === 'today'); root.classList.toggle('mode-orb', m === 'orb');
    tog.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    labels.forEach(function (t) { t.textContent = t.getAttribute(m === 'today' ? 'data-today' : 'data-orb'); });
  }); });

  /* ---------------- the orb speaks first: the line types itself in ---------------- */
  var say = document.querySelector('.say-t');
  if (say && !RM) { var full = say.textContent, k = 0; say.textContent = '';
    setTimeout(function typ() { say.textContent = full.slice(0, ++k); if (k < full.length) setTimeout(typ, 30 + (full[k - 1] === '.' || full[k - 1] === '?' ? 260 : 0)); }, 700); }

  /* ---------------- keep-scrolling cue: shows at load and after a pause inside a pinned section ---------------- */
  var cue = document.querySelector('.cue'), idleT;
  function pinnedOpen() {
    if (PHONE || RM) return scrollY < 120;
    var h = hero && hero.getBoundingClientRect(), st = story && story.getBoundingClientRect();
    if (h && h.bottom > innerHeight * 0.9 && progress(hero) < 0.9) return true;
    if (st && st.top <= 1 && st.bottom >= innerHeight && progress(story) < 0.97) return true;
    return false;
  }
  function cueShow() { if (cue && pinnedOpen()) cue.classList.add('show'); }
  if (cue) {
    setTimeout(cueShow, 1500);
    window.addEventListener('scroll', function () { cue.classList.remove('show'); clearTimeout(idleT); idleT = setTimeout(cueShow, 2500); }, { passive: true });
  }
  /* WebGL after first paint, so the text is the LCP and nothing heavy blocks it */
  var go = function () { requestAnimationFrame(function () { setTimeout(startOrb, 0); }); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();

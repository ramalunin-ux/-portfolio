# Run by polish.py right after pages_block.py (exec, shares its namespace: doc, head, style, E, SITE, ART, P, pj_urls, ...).
# Builds /orb: copy = "COPY orb page v1 (for Rama review).md" (humanized), design direction A (console) + B's stage reveal.
ORB = '/orb'
O_TITLE = 'The Orb · The System Behind Your Future Video Department · Rama Lunin'
O_DESC = ("The tool you need doesn't exist yet. What if it did today? "
          "The Orb is the agent-driven system behind your future video department.")
O_LEAD = ("Your production needs a tool that doesn't exist yet. The Orb is how it gets built that day: one console to talk to, "
          "and lead agents that carry every video from approved script to sign-off. It already runs my own department, and it's built to run your future one.")
SPEAK = "The tool you need doesn't exist yet. What if it did today?"
HOOK = "I don't wait for new tools, and I don't ask anyone to build anything. I see what the production needs and I go and make it happen."
STAGES = [
 ('The idea', 'An approved script starts it',
  'The script is approved. Then it waits for someone to have a free afternoon.',
  'An approved script is the starting signal. Work begins the same day, and nobody has to kick it off by hand.',
  'How many approved ideas are sitting in your backlog right now?'),
 ('The leads', 'Two leads build in parallel',
  'One editor cuts the presenter, then builds the graphics, then does the fixes. Everything queues behind one person.',
  'Two lead agents pick it up at once. One builds the presenter side, the other the product UI and graphics.',
  'What does your team wait on most?'),
 ('QA', 'An independent lead checks the cut',
  'Notes live in email threads and chat. Some get lost, and the same mistakes come back next month.',
  "A separate QA lead checks every cut. It never builds anything, so it has no stake in what it's reviewing, and it sends fixes back until the cut holds up.",
  'Who catches the mistakes on your team, and how late?'),
 ('Your review', 'You make the calls that matter',
  'You get pulled into every small decision, and the big creative calls end up rushed.',
  'You see each video twice: once for the presenter, once for the finished cut. Nothing moves on without your sign-off.',
  'How much of your week goes to small decisions?'),
 ('Publish', 'Out the door',
  'Finished files sit in a folder until someone has time to package and upload them.',
  "After sign-off the video gets its end card and goes out for release. My own department has shipped 108+ videos this way, and it's still counting.",
  'What would your team make with that time back?'),
]
O_FAQ = [
 ('What is the Orb?', "It's the console I use to run my video department. I talk to it, it routes each job to the right lead agent, and it tells me when something needs my decision."),
 ('Did you build it yourself?', 'Yes. I built it piece by piece while the videos were in production, each time something slowed us down.'),
 ('Does anything go out without a person checking it?', 'No. A separate QA lead checks every cut, and then I review it myself. Nothing goes out without my sign-off.'),
 ('Can you set up something like this for my team?', 'Yes. I start from what your production actually needs and build the parts that save your team the most time first.'),
]
# Orb teaser video slot (Rama 12-01: stays OUT until he decides on the re-render of 0:32.6-0:38.6).
# To add it: ORB_VIDEO = ('full/orb-teaser.mp4', 'img/orb-teaser.webp') with the cleared file copied into site/full + site/img.
ORB_VIDEO = None
import os
CHAOS = os.environ.get('CHAOS') == '1'   # (Rama 12-01) "Your team today" chaos mode; ships only after his OK + QA
CN = [('idea', 'Idea', 70, 120), ('lead', 'Leadership', 250, 36), ('mkt', 'Marketing', 400, 204), ('ed', 'Editor', 520, 70),
      ('des', 'Designer', 660, 200), ('rev', 'Review', 760, 40), ('fl', 'Freelancer', 880, 176), ('pub', 'Publish', 1000, 110)]
_tangle = [('idea','lead'),('idea','mkt'),('lead','ed'),('mkt','ed'),('lead','rev'),('ed','des'),('mkt','des'),('des','rev'),('rev','fl'),('ed','fl'),('lead','mkt'),('fl','pub'),('rev','idea'),('des','lead')]
_pos = {k: (x, y) for k, _, x, y in CN}
def _arc(a, b, bend):
    (x1, y1), (x2, y2) = _pos[a], _pos[b]; mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    return 'M%d %d Q%d %d %d %d' % (x1, y1, mx + bend * (y2 - y1) * 0.35, my - bend * (x2 - x1) * 0.18, x2, y2)
CHAOS_SVG = ('<svg class="chaos-svg" viewBox="0 0 1064 240" aria-hidden="true">'
  + ''.join('<path class="ch-l" d="%s"/>' % _arc(a, b, 1 if k % 2 else -1) for k, (a, b) in enumerate(_tangle))
  + ''.join('<g class="ch-n" data-n="%s"><rect x="%d" y="%d" width="%d" height="34" rx="17"/><text x="%d" y="%d">%s</text></g>'
            % (k, x - (len(t) * 5 + 22), y - 17, len(t) * 10 + 44, x, y + 5, t) for k, t, x, y in CN)
  + '<g class="tok ch-tok" transform="translate(70 86)"><line class="stem" x1="0" y1="8" x2="0" y2="34"/><circle r="16" class="tg" filter="url(#glow)"/>'
    '<rect x="-13" y="-8" width="26" height="16" rx="4"/><path d="M-3 -4 L4 0 L-3 4Z"/></g></svg>')
CHAOS_POOL = ('<div class="ch-hud" aria-hidden="true"><span class="ch-v">v1</span> · <span class="ch-d">Day 1</span></div>'
  + ''.join('<div class="cb" aria-hidden="true"></div>' for _ in range(4)))
MINI = ('<div class="st-mini" aria-hidden="true"><svg viewBox="0 0 360 150">'
  '<g class="mini-today"><path class="ch-l" d="M36 104 Q70 40 120 44"/><path class="ch-l" d="M120 44 Q160 120 190 112"/><path class="ch-l" d="M190 112 Q230 30 262 44"/>'
  '<path class="ch-l" d="M262 44 Q200 150 36 104"/><path class="ch-l" d="M120 44 Q190 0 262 44"/><path class="ch-l" d="M262 44 Q300 60 324 104"/>'
  + ''.join('<g class="ch-n"><rect x="%d" y="%d" width="%d" height="28" rx="14"/><text x="%d" y="%d">%s</text></g>' % (x - w // 2, y - 14, w, x, y + 4, t)
            for t, x, y, w in [('Idea', 36, 104, 56), ('Leaders', 120, 44, 72), ('Editor', 190, 112, 66), ('Review', 262, 44, 68), ('Publish', 324, 104, 66)])
  + '</g><g class="mini-orb"><path class="mini-rail" d="M40 80 L320 80"/>'
  '<g class="mn"><rect x="4" y="62" width="72" height="36" rx="18"/><text x="40" y="85">Idea</text></g>'
  '<g class="mn"><rect x="128" y="62" width="104" height="36" rx="18"/><text x="180" y="85">Leads + QA</text></g>'
  '<g class="mn"><rect x="270" y="62" width="86" height="36" rx="18"/><text x="313" y="85">Publish</text></g></g>'
  '<g class="tok tok-m" transform="translate(40 46)"><line class="stem" x1="0" y1="8" x2="0" y2="34"/><circle r="14" class="tg"/>'
  '<rect x="-12" y="-7" width="24" height="14" rx="4"/><path d="M-3 -4 L4 0 L-3 4Z"/></g></svg>'
  '<div class="ch-hud"><span class="ch-v">v1</span> · <span class="ch-d">Day 1</span></div><div class="cb"></div><div class="cb"></div><div class="pub-pop">Published</div></div>')
LOOPS = [('vid/v_launch.mp4', 'vid/v_launch.webp', 'PopdockAI launch film', 1.778),
         ('vid/m_CwM2VC88CD4.mp4', 'vid/m_CwM2VC88CD4.webp', 'PopdockAI deep dive with Marcus', 1.778),
         ('vid/v_yKqtPqPuN_0.mp4', 'vid/v_yKqtPqPuN_0.webp', 'PopdockAI Short', 0.5625),
         ('vid/b_lumi-ugc.mp4', 'vid/b_lumi-ugc.webp', 'LumiMeds UGC ads', 0.5625)]

LOVE = ("Working this way made me fall in love with my workflow again, and that's what I want for your team too. The busywork goes away. "
        "Nobody chases files or waits on a hand-off, so the day goes to the creative calls, the part people got into video for. "
        "The smoother the workflow gets, the more everyone enjoys the work.")
hook_html = ''.join('<span class="w">%s </span>' % E(w) for w in HOOK.split())
svg = '''<svg class="st-svg" viewBox="0 0 1064 240" role="img" aria-label="How a video moves through the Orb: idea, presenter lead and UI lead in parallel, QA lead, my review, publish">
<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
<path class="rail path-a" d="M70 120 C180 120 200 50 300 50 L430 50 C520 50 530 120 620 120 L990 120"/>
<path class="rail path-b" d="M70 120 C180 120 200 190 300 190 L430 190 C520 190 530 120 620 120"/>
<path class="trail trail-a" d="M70 120 C180 120 200 50 300 50 L430 50 C520 50 530 120 620 120 L990 120"/>
<path class="trail trail-b" d="M70 120 C180 120 200 190 300 190 L430 190 C520 190 530 120 620 120"/>
<g class="st-node" data-k="0"><rect x="10" y="98" width="120" height="44" rx="22"/><text x="70" y="125" data-orb="Idea" data-today="Idea">Idea</text></g>
<g class="st-node" data-k="1"><rect x="290" y="28" width="150" height="44" rx="22"/><text x="365" y="55" data-orb="Presenter lead" data-today="Editor">Presenter lead</text></g>
<g class="st-node ui-node" data-k="1"><rect x="290" y="168" width="150" height="44" rx="22"/><text x="365" y="195" data-orb="UI lead" data-today="Designer queue">UI lead</text></g>
<g class="st-node" data-k="2"><rect x="560" y="98" width="120" height="44" rx="22"/><text x="620" y="125" data-orb="QA lead" data-today="Reviews">QA lead</text></g>
<g class="st-node key" data-k="3"><rect x="730" y="98" width="140" height="44" rx="22"/><text x="800" y="125" data-orb="Your review" data-today="Revisions">Your review</text></g>
<g class="st-node" data-k="4"><rect x="930" y="98" width="120" height="44" rx="22"/><text x="990" y="125" data-orb="Publish" data-today="Publish">Publish</text></g>
<g class="tok tok-b" transform="translate(70 86)"><line class="stem" x1="0" y1="8" x2="0" y2="34"/><circle r="16" class="tg" filter="url(#glow)"/><rect x="-13" y="-8" width="26" height="16" rx="4"/><path d="M-3 -4 L4 0 L-3 4Z"/></g>
<g class="tok tok-a" transform="translate(70 86)"><line class="stem" x1="0" y1="8" x2="0" y2="34"/><circle r="16" class="tg" filter="url(#glow)"/><rect x="-13" y="-8" width="26" height="16" rx="4"/><path d="M-3 -4 L4 0 L-3 4Z"/></g>
</svg>'''
loops_html = '<div class="st-loops" aria-label="Videos from the department">' + ''.join(
    '<span class="lp" style="--ar:%s"><video muted loop playsinline preload="none" data-poster="/%s" data-src="/%s" aria-label="%s, muted loop"></video></span>'
    % (ar, po, src, E(lb)) for src, po, lb, ar in LOOPS) + '</div>'
stage_html = ''.join(
    '<div class="st-copy%s" aria-hidden="true"><span class="st-k">%02d · %s</span><h3>%s</h3>'
    '<div class="st-tracks"><div class="tr tr-today"><span class="tr-l">Your team today</span><p>%s</p></div>'
    '<div class="tr tr-orb"><span class="tr-l">With the Orb</span><p>%s</p></div></div><p class="st-q">%s</p></div>'
    % (' st-pub' if i == 4 else '', i + 1, E(k), E(h), E(td), E(wo), E(q)) for i, (k, h, td, wo, q) in enumerate(STAGES))
orb_main = ''.join([
 '<section class="orb-hero"><div class="hero-pin wrap">',
 '<div class="orb-txt"><span class="kick">How I work</span><h1>The Orb: the system behind your future video department</h1>',
 '<p class="orb-lead">%s</p><p class="orb-hook" aria-label="%s">%s</p></div>' % (E(O_LEAD), E(HOOK), hook_html),
 '<div class="orb-vis"><span class="orb-css" aria-hidden="true"></span><canvas class="orb-gl" aria-hidden="true"></canvas>'
 '<p class="orb-say"><span class="say-t">%s</span><span class="say-c" aria-hidden="true"></span></p></div>' % E(SPEAK),
 '</div></section>',
 '<section class="wrap orb-two"><div><h2>I don\'t wait for new tools</h2><p>%s</p></div><div><h2>What the Orb is</h2><p>%s</p></div></section>' % (
   E("I don't wait for new tools to come out, and I don't ask anyone to build anything. I see what the production needs while it's happening, and I go and make it happen. Every part of the Orb started that way: as the fix for something that was slowing a real video down."),
   E("The Orb is my director's console. I talk to it the way I'd talk to a producer sitting next to me: what's blocked, what's next, what needs my eye. It doesn't do the heavy work itself. It hands each job to its own agent, keeps track of where everything stands and comes back to me when a decision is mine.")),
 '<section class="orb-story"><div class="st-pin wrap"><div class="st-head"><div><h2>How a video moves through it</h2>',
 '<p class="st-hint">Scroll to follow one video from approved script to release.<span class="st-chev" aria-hidden="true"></span></p></div>',
 '<div class="st-ctl"><div class="st-prog" aria-hidden="true"><span class="st-bars"><i></i><i></i><i></i><i></i><i></i></span><span class="st-n">1 / 5</span></div>'
 '<div class="st-tog" role="group" aria-label="Compare"><button type="button" data-mode="today" aria-pressed="false">Your team today</button>'
 '<button type="button" data-mode="orb" aria-pressed="true">With the Orb</button></div></div></div>',
 '<div class="st-dia">', svg, (CHAOS_SVG + CHAOS_POOL) if CHAOS else '', '<div class="pub-pop" aria-hidden="true">Published</div></div>',
 MINI if CHAOS else '',
 '<div class="st-panel"><div class="st-stack">', stage_html, '</div>', loops_html, '</div></div></section>',
 ('<section class="wrap orb-video"><h2>See it in action</h2><video controls playsinline preload="none" poster="/%s" src="/%s" '
  'aria-label="The Orb, a short demo"></video></section>' % (ORB_VIDEO[1], ORB_VIDEO[0])) if ORB_VIDEO else '',
 '<section class="wrap orb-human"><h2>What stays human</h2><ul>',
 ''.join('<li>%s</li>' % E(x) for x in ['The idea and the story.', 'The look of every series.', 'Every review, and the final sign-off on every frame.']),
 '</ul><p class="orb-line">The agents do the legwork. The calls are mine.</p>',
 '<h2 class="orb-love-h">Fall in love with the work again</h2><p class="orb-love">%s</p>' % E(LOVE),
 '<p class="orb-links"><a href="/work/popdockai">PopdockAI case study →</a><a href="%s">Agent-driven video production →</a></p></section>' % ART,
 '<section class="wrap orb-faq"><h2>FAQ</h2>', ''.join('<h3>%s</h3><p>%s</p>' % (E(q), E(a)) for q, a in O_FAQ), '</section>',
 '<div class="wrap"><div class="pg-cta orb-close"><h2>What would your department look like?</h2>'
 '<p>Tell me how your team works today, and I\'ll show you what the Orb would change.</p>'
 '<div class="ctas"><a class="go" href="mailto:ramalunin@gmail.com?subject=Let%%27s%%20build%%20our%%20Orb">Let\'s build yours →</a><a href="%s">How I work</a></div></div></div>'
 '<div class="cue" aria-hidden="true"><span class="cue-m"></span><span class="cue-d">Scroll</span><span class="cue-p">Swipe up</span></div>' % ART,
])
ORB_CSS = '''<style>
[data-page="orb"]{--paper:#07080a;--ink:#e9ecef;--grey:#9aa3ad;--rule:#ffffff24;--card:#111316}
html:has([data-page="orb"]),body:has([data-page="orb"]){background:#07080a;color:#e9ecef}
[data-page="orb"] .nav .lk.open,[data-page="orb"] .nav .dd-m{background:#111316}
[data-page="orb"] .nav .dd-m a:hover{background:#1b1e22}
.orb-hero{height:175vh;position:relative}
.hero-pin{position:sticky;top:0;min-height:100vh;display:grid;grid-template-columns:1.05fr .95fr;gap:32px;align-items:center}
.orb-txt h1{font:900 clamp(40px,5.6vw,78px)/.95 var(--display);font-stretch:112%;text-transform:uppercase;margin:16px 0 20px;color:#fff}
.orb-lead{font-size:18px;line-height:1.6;color:#c9ced4;max-width:54ch}
.orb-hook{margin-top:26px;font:800 clamp(20px,2.2vw,28px)/1.25 var(--display);font-stretch:104%;color:#fff;max-width:30ch}
.orb-hook .w{opacity:.45;transition:opacity .12s linear}
.orb-vis{position:relative;width:100%;max-width:560px;aspect-ratio:1;justify-self:center}
.orb-css{position:absolute;inset:20%;border-radius:50%;background:radial-gradient(circle at 38% 34%,#eafff0 0,#7cf3a0 12%,#19c94a 34%,#0d6b2a 62%,#06200d 80%);
 box-shadow:0 0 80px 20px #19c94a55,0 0 180px 60px #19c94a22;animation:orb-breathe 5s ease-in-out infinite;transition:opacity .8s cubic-bezier(.23,1,.32,1)}
@keyframes orb-breathe{50%{transform:scale(1.035)}}
.orb-gl{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .8s cubic-bezier(.23,1,.32,1)}
.orb-gl.on{opacity:1}.orb-gl.on + .orb-css,.orb-vis:has(.orb-gl.on) .orb-css{opacity:0}
.orb-two{display:grid;grid-template-columns:1fr 1fr;gap:56px;padding-top:24px;padding-bottom:40px}
.orb-two h2,.orb-human h2,.orb-faq h2,.st-head h2{font:800 clamp(22px,3vw,32px)/1.05 var(--display);font-stretch:108%;text-transform:uppercase;margin:0 0 14px;color:#fff}
.orb-two p,.orb-human li,.orb-faq p{font-size:17px;line-height:1.65;color:#c9ced4}
.orb-story{height:460vh;position:relative}
.st-pin{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;justify-content:center;gap:18px}
.st-head p{color:#9aa3ad;margin:0}
.st-dia,.st-mini{position:relative}
.chaos-svg{position:absolute;inset:0;width:100%;height:auto;overflow:visible;opacity:0;transform:scale(1.02);pointer-events:none;transition:opacity .45s cubic-bezier(.23,1,.32,1),transform .45s cubic-bezier(.23,1,.32,1),filter .45s ease;filter:blur(2px)}
.mode-today .chaos-svg{opacity:1;transform:none;filter:none}
.st-svg{transition:opacity .45s cubic-bezier(.23,1,.32,1),filter .45s ease}
.chaos-on.mode-today .st-svg{opacity:0;filter:blur(2px)}
.ch-l{fill:none;stroke:#9aa3ad;stroke-width:1.4;stroke-dasharray:5 6;opacity:.55}
.ch-n rect{fill:#16181b;stroke:#ffffff38}.ch-n text{fill:#c9ced4;font:500 11px var(--mono);letter-spacing:.05em;text-transform:uppercase;text-anchor:middle}
.ch-n.hit rect{stroke:#e9ecef;fill:#202327}
.ch-tok rect,.ch-tok .tg{fill:#e9ecef}.ch-tok .stem{stroke:#e9ecef}.ch-tok path{fill:#07080a}
.ch-hud{position:absolute;right:0;top:-6px;font:600 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:#e9ecef;background:#16181b;border:1px solid #ffffff2e;border-radius:999px;padding:6px 12px;opacity:0;transition:opacity .3s ease}
.mode-today .ch-hud{opacity:1}
.cb{position:absolute;padding:6px 10px;border-radius:12px 12px 12px 3px;background:#202327;border:1px solid #ffffff38;font:600 12.5px/1.2 var(--body);color:#fff;white-space:nowrap;transform:translate(-20%,-170%) scale(.96);opacity:0;transition:opacity .2s cubic-bezier(.23,1,.32,1),transform .2s cubic-bezier(.23,1,.32,1);pointer-events:none;box-shadow:0 8px 20px #0008}
.cb.on{opacity:1;transform:translate(-20%,-185%)}
.cb b{font:500 10px var(--mono);text-transform:uppercase;letter-spacing:.05em;color:#9aa3ad;margin-right:6px}
.mini-today,.mini-orb{transition:opacity .4s ease}.mode-today .mini-orb,.mode-orb .mini-today{opacity:0}
.mode-orb .tok-m rect,.mode-orb .tok-m .tg{fill:#19c94a}.mode-orb .tok-m .stem{stroke:#19c94a}
.mode-today .tok-m rect,.mode-today .tok-m .tg{fill:#e9ecef}
.st-mini .ch-hud{top:-10px}.st-mini .cb{font-size:11.5px}
.st-mini{display:none}
.bub,.bub-cap,.pub-pop{position:absolute;pointer-events:none;opacity:0;transform:translateY(6px) scale(.96);transition:opacity .22s cubic-bezier(.23,1,.32,1),transform .22s cubic-bezier(.23,1,.32,1);white-space:nowrap}
.bub{padding:7px 11px;border-radius:12px 12px 12px 3px;background:#16181b;border:1px solid #ffffff2e;font:600 13px/1.2 var(--body);color:#e9ecef;box-shadow:0 8px 22px #0007}
.bub b{display:block;font:500 10px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:#9aa3ad;margin-bottom:3px}
.bub.on,.bub-cap.on,.pub-pop.on{opacity:1;transform:none}
.bub-cap{font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:#9aa3ad}
.pub-pop{left:auto;right:0;top:44%;padding:6px 12px;border-radius:999px;background:#19c94a;color:#07080a;font:700 12px var(--mono);text-transform:uppercase;letter-spacing:.05em;box-shadow:0 0 24px #19c94a88;transform:translateY(6px) scale(.9)}
.mode-today .ui-node,.mode-today .path-b,.mode-today .trail-b{opacity:.12}
.mode-today .tok-b{display:none}
.mini-rail{fill:none;stroke:#ffffff24;stroke-width:2}.mode-orb .mini-rail{stroke:#19c94a}.mode-today .mini-rail{stroke:#9aa3ad;stroke-dasharray:5 6}
.mn rect{fill:#0d0f11;stroke:#ffffff2e}.mn text{fill:#e9ecef;font:500 11px var(--mono);letter-spacing:.05em;text-transform:uppercase;text-anchor:middle}
.orb-rm .bub,.orb-rm .bub-cap,.orb-rm .pub-pop{transition:none}
.st-hint{animation:st-pulse 2.4s cubic-bezier(.77,0,.175,1) infinite}
@keyframes st-pulse{0%,100%{opacity:1}50%{opacity:.35}}
.st-chev{display:inline-block;width:7px;height:7px;margin-left:10px;border-right:1.5px solid #19c94a;border-bottom:1.5px solid #19c94a;transform:translateY(-3px) rotate(45deg);animation:st-bob 1.6s cubic-bezier(.77,0,.175,1) infinite}
@keyframes st-bob{50%{transform:translateY(1px) rotate(45deg)}}
.st-scrolling .st-hint,.st-done .st-hint{animation:none;opacity:1}.st-scrolling .st-chev,.st-done .st-chev{animation:none;opacity:0}
.st-svg{width:100%;height:auto;overflow:visible}
.st-svg .rail{fill:none;stroke:#ffffff1c;stroke-width:2}
.st-svg .trail{fill:none;stroke:#19c94a;stroke-width:2.5;stroke-linecap:round}
.st-node rect{fill:#0d0f11;stroke:#ffffff2e;transition:stroke .3s ease,fill .3s ease}
.st-node text{fill:#9aa3ad;font:500 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;text-anchor:middle;transition:fill .3s ease}
.st-node.lit rect{stroke:#19c94a88}.st-node.lit text{fill:#e9ecef}
.st-node.now rect{fill:#0f2a17;stroke:#19c94a}.st-node.now text{fill:#fff}
.st-node.key.now rect{fill:#19c94a}.st-node.key.now text{fill:#07080a}
.tok .stem{stroke:#19c94a;stroke-width:1.5;opacity:.7}.tok rect{fill:#19c94a}.tok path{fill:#07080a}.tok .tg{fill:#19c94a;opacity:.55}
.tok-b{transition:opacity .25s ease}
.st-panel{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:36px;align-items:start;min-height:230px}
.st-stack{display:grid}
.st-copy{grid-area:1/1;opacity:0;transform:translateY(12px);transition:opacity .3s cubic-bezier(.23,1,.32,1),transform .3s cubic-bezier(.23,1,.32,1)}
.st-copy.on{opacity:1;transform:none}
.st-k{font:500 12px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:#19c94a}
.st-copy h3{font:800 24px/1.1 var(--display);font-stretch:106%;text-transform:uppercase;margin:8px 0 12px;color:#fff}
.st-tracks{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.tr{padding-left:14px;border-left:2px solid #ffffff24;transition:opacity .3s ease,border-color .3s ease}
.tr-l{display:block;font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:#9aa3ad;margin-bottom:4px}
.tr p{margin:0;font-size:16px;line-height:1.55;color:#c9ced4}
.tr-orb{border-left-color:#19c94a}.tr-orb .tr-l{color:#19c94a}
.mode-today .tr-orb{opacity:.45;border-left-color:#ffffff24}.mode-today .tr-orb .tr-l{color:#9aa3ad}.mode-today .tr-today{border-left-color:#e9ecef}.mode-today .tr-today .tr-l{color:#e9ecef}
.mode-orb .tr-today{opacity:.55}
.st-q{margin:14px 0 0;font:700 17px/1.35 var(--body);color:#fff}
.st-q::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#19c94a;margin-right:10px;vertical-align:2px}
.st-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap}
.st-ctl{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.st-prog{display:flex;align-items:center;gap:10px;font:500 12px var(--mono);letter-spacing:.06em;color:#c9ced4}
.st-bars{display:flex;gap:4px}.st-bars i{width:22px;height:4px;border-radius:2px;background:#ffffff24;transition:background-color .3s ease}
.st-bars i.on{background:#19c94a}.mode-today .st-bars i.on{background:#e9ecef}
.st-tog{display:inline-flex;padding:4px;border:1px solid #ffffff2e;border-radius:999px;gap:4px}
.st-tog button{font:600 12px var(--mono);text-transform:uppercase;letter-spacing:.04em;color:#c9ced4;background:transparent;border:0;border-radius:999px;padding:10px 16px;min-height:40px;cursor:pointer;transition:background-color .2s ease,color .2s ease,transform .16s cubic-bezier(.23,1,.32,1)}
.st-tog button[aria-pressed="true"]{background:#e9ecef;color:#07080a}
.st-tog button[data-mode="orb"][aria-pressed="true"]{background:#19c94a}
.st-tog button:active{transform:scale(.97)}
.mode-today .st-svg .trail{stroke:#9aa3ad;stroke-dasharray:6 7 !important;stroke-dashoffset:0 !important;opacity:.8}
.mode-today .st-node.now rect,.mode-today .st-node.lit rect{stroke:#9aa3ad;fill:#16181b}.mode-today .st-node.key.now rect{fill:#e9ecef}
.mode-today .tok rect,.mode-today .tok .tg{fill:#9aa3ad}.mode-today .tok .stem{stroke:#9aa3ad}
.orb-say{position:absolute;left:2%;bottom:6%;max-width:260px;margin:0;padding:12px 14px;background:#111316;border:1px solid #ffffff24;border-radius:16px 16px 16px 4px;font:600 15px/1.4 var(--body);color:#e9ecef;box-shadow:0 12px 30px #0006}
.say-c{display:inline-block;width:7px;height:15px;background:#19c94a;margin-left:3px;vertical-align:-2px;animation:say-b 1s steps(1) infinite}
@keyframes say-b{50%{opacity:0}}
.orb-close .ctas .go{background:#19c94a;color:#07080a;border-color:#19c94a}
.cue{position:fixed;left:50%;bottom:22px;transform:translate(-50%,8px);display:flex;flex-direction:column;align-items:center;gap:6px;font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:#c9ced4;opacity:0;pointer-events:none;transition:opacity .35s ease,transform .35s cubic-bezier(.23,1,.32,1);z-index:20}
.cue.show{opacity:1;transform:translate(-50%,0)}
.cue-m{width:12px;height:12px;border-right:2px solid #19c94a;border-bottom:2px solid #19c94a;transform:rotate(45deg);animation:cue-b 1.6s cubic-bezier(.77,0,.175,1) infinite}
@keyframes cue-b{50%{transform:translateY(6px) rotate(45deg)}}
.cue-p{display:none}
@media (max-width:760px),(hover:none){.cue-d{display:none}.cue-p{display:inline}}
.st-copy p{margin:0;color:#c9ced4;font-size:17px;line-height:1.6;max-width:56ch}
.st-loops{display:flex;gap:8px;height:150px;opacity:0;transform:translateY(16px);transition:opacity .5s cubic-bezier(.23,1,.32,1),transform .5s cubic-bezier(.23,1,.32,1)}
.st-loops.on{opacity:1;transform:none}
.st-loops .lp{flex:var(--ar) 1 0;min-width:0;border-radius:14px;overflow:hidden;background:#111316}
.st-loops .lp:nth-child(2){transition-delay:60ms}.st-loops video{width:100%;height:100%;object-fit:cover;display:block}
.orb-video{padding-top:72px}.orb-video video{width:100%;border-radius:22px;background:#111316;aspect-ratio:16/9}
.orb-human{padding-top:72px}.orb-human ul{padding-left:20px;margin:0 0 14px}
.orb-love-h{font:800 clamp(22px,3vw,32px)/1.05 var(--display);font-stretch:108%;text-transform:uppercase;margin:56px 0 14px;color:#fff}.orb-love{font-size:19px;line-height:1.6;color:#e9ecef;max-width:60ch;margin:0 0 28px}
.orb-line{font:800 22px/1.2 var(--display);font-stretch:104%;color:#fff;margin:18px 0}
.orb-links{display:flex;gap:22px;flex-wrap:wrap;font:500 12px var(--mono);text-transform:uppercase;letter-spacing:.04em}
.orb-links a{border-bottom:1px solid currentColor;color:#19c94a}
.orb-faq{padding-top:48px}.orb-faq h3{font:700 17px/1.35 var(--body);margin:22px 0 6px;color:#fff}
[data-page="orb"] .pg-cta{border-top-color:#ffffff33}
[data-page="orb"] .pg-cta p{color:#c9ced4}
@media (max-width:760px){
 .orb-hero{height:auto}.hero-pin{position:relative;min-height:0;grid-template-columns:1fr;padding-top:8px;padding-bottom:24px}
 .orb-vis{order:-1;max-width:240px}
 .orb-two{grid-template-columns:1fr;gap:8px}
 .orb-story{height:auto}.st-pin{position:relative;height:auto;padding-bottom:24px}
 .st-svg,.st-dia{display:none}
 .st-mini{display:none}
 .bub{font-size:12px}
 .st-panel{grid-template-columns:1fr;gap:16px}
 .st-copy{grid-area:auto;margin-bottom:28px}
 .st-tracks{grid-template-columns:1fr;gap:12px}
 .orb-say{left:0;bottom:-4px;max-width:220px;font-size:14px}
 .st-prog{display:none}
 .st-tog button{padding:8px 12px}
 .st-loops{height:150px}
}
.orb-rm .orb-hook .w{opacity:1}
.orb-rm .tok{display:none}
.orb-rm .orb-css,.orb-rm .say-c,.orb-rm .cue-m,.orb-rm .st-chev{animation:none}
.orb-static .orb-story{height:auto}.orb-static .st-pin{position:relative;height:auto}
.orb-static .st-copy{grid-area:auto;opacity:1;transform:none;margin-bottom:18px}
.orb-static .tok{display:none}.orb-static .st-loops{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.st-copy,.st-loops,.orb-gl,.orb-css{transition:none}}
</style>'''
ORB_LD = [
 {'@type': 'Article', '@id': SITE + ORB + '#article', 'headline': 'The Orb: the system behind your future video department', 'description': O_DESC,
  'author': {'@id': SITE + '/#rama'}, 'publisher': {'@id': SITE + '/#rama'}, 'datePublished': '2026-12-01', 'dateModified': '2026-12-01',
  'image': SITE + '/img/og-rama-lunin.jpg', 'mainEntityOfPage': SITE + ORB, 'about': 'Agent-driven video production system'},
 {'@type': 'FAQPage', '@id': SITE + ORB + '#faq', 'mainEntity': [
  {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in O_FAQ]},
 {'@type': 'BreadcrumbList', 'itemListElement': [
  {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
  {'@type': 'ListItem', 'position': 2, 'name': 'The Orb', 'item': SITE + ORB}]},
]
_o = doc('orb', O_TITLE, O_DESC, ORB, ORB_LD, orb_main)
_o = _o.replace('<style>', '<link rel="preload" as="font" type="font/woff2" href="/fonts/k3kQo8UDI-1M0wlSfdnoLmvDIaI.woff2" crossorigin>\n<style>', 1)
import hashlib
_ov = hashlib.sha1(open('/Users/ramalumin/Documents/Personal/website-refresh-2026-11-30/seo-work/assets/orb.js', 'rb').read()).hexdigest()[:8]
_o = _o.replace('</head>', ORB_CSS + '</head>', 1).replace('</body>', '<script src="/js/orb.js?v=%s" defer></script>\n</body>' % _ov, 1)
open(P('orb.html'), 'w').write(_o)
shutil.copy('/Users/ramalumin/Documents/Personal/website-refresh-2026-11-30/seo-work/assets/orb.js', P('js', 'orb.js'))
pj_urls.insert(0, ORB)
print('orb page: /orb')

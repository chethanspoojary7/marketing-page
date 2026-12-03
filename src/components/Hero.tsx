import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SERVICES, imgUrl } from '../data/services';
import { Bolt } from '../ui';
import { useUi } from '../uiContext';

const TABLET_BREAKPOINT = 1024;
const getScrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

/**
 * The Vante scroll hero, ported 1:1 from the spec-exact single file:
 * one smoothed scroll progress p drives the opposite-running headline,
 * the fixed CatmullRom ribbon rail, and the 3x3 grid landing.
 * The only change from the original is the cards: 9 Flash service
 * images (TextureLoader) instead of 8 R2 videos (VideoTexture).
 */
export default function Hero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l2Ref = useRef<HTMLSpanElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const rule2Ref = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { openModal, openMenu } = useUi();

  useEffect(() => {
    let cancelled = false;
    let sceneCleanup: (() => void) | undefined;
    let loading = false;
    const showMobileGalleryFallback = () => {
      if (window.innerWidth > TABLET_BREAKPOINT) return;
      const gallery = galleryRef.current;
      if (!gallery) return;
      gallery.style.visibility = 'visible';
      gallery.style.opacity = '1';
      gallery.style.pointerEvents = 'auto';
      gallery.setAttribute('aria-hidden', 'false');
      gallery.inert = false;
    };

    const initialize = () => {
      if (cancelled || loading || sceneCleanup) return;
      loading = true;

      void import('three').then((THREE) => {
        loading = false;
        if (cancelled) return;
        const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
        const mix = (a: number, b: number, t: number) => a + (b - a) * t;
        const ease = (t: number) => t * t * (3 - 2 * t);
        const out = (t: number) => 1 - (1 - t) ** 3;
        const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

        const canvas = canvasRef.current!;
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setClearColor(0, 0);
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        const scene = new THREE.Scene();
        const FOV = 35;
        const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

        /* ---------- ribbon path ---------- */
        let path: import('three').CatmullRomCurve3;
        let PATH_L = 1;
        const SAMPLES = 1200;
        const pathP: import('three').Vector3[] = [];
        const pathT: import('three').Vector3[] = [];
        const PH0 = -1.5;
        const PH1 = Math.PI * 2 + 1.35;
        function buildPath() {
          const pts: import('three').Vector3[] = [];
          for (let i = 0; i <= 160; i++) {
            const t = i / 160;
            const ph = mix(PH0, PH1, t);
            const cs = Math.cos(ph);
            const u = 2 * t - 1;
            const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
            const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
            pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth));
          }
          path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
          path.arcLengthDivisions = 1500;
          PATH_L = path.getLength();
          pathP.length = pathT.length = 0;
          for (let i = 0; i <= SAMPLES; i++) {
            const u = i / SAMPLES;
            pathP.push(path.getPointAt(u));
            pathT.push(path.getTangentAt(u));
          }
        }
        const at = (s: number, op: import('three').Vector3, ot: import('three').Vector3) => {
          const f = clamp(s / PATH_L) * SAMPLES;
          const i = Math.min(SAMPLES - 1, Math.floor(f));
          const k = f - i;
          op.lerpVectors(pathP[i], pathP[i + 1], k);
          ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
        };

        /* ---------- cards ---------- */
        const CARD_W = 2.1;
        const CARD_H = 1.32;
        const GAP = 0.03;
        const STEP = CARD_W + GAP;
        const NX = 28;
        const NY = 3;
        const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
        const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
    void main(){
      vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
      float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
      float px=fwidth(d),a=1.-smoothstep(-px,px,d);
      if(a<.01)discard;
      vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
      vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
      float edge=smoothstep(-.012-px,-.012,d);
      gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
    }`;
        const loader = new THREE.TextureLoader();
        interface Card {
          i: number;
          title: string;
          page: string;
          tex: import('three').Texture;
          geo: import('three').PlaneGeometry;
          mat: import('three').ShaderMaterial;
          mesh: import('three').Mesh;
          rect: { x: number; y: number; w: number; h: number; vw: number; vh: number; c: number; r: number } | null;
        }
        const cards: Card[] = SERVICES.map((s, i) => {
          const tex = loader.load(imgUrl(s.img), () => {
            if (!tex.image) return;
            const va = (tex.image as HTMLImageElement).width / (tex.image as HTMLImageElement).height;
            const ca = CARD_W / CARD_H;
            mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
            mat.uniforms.ready.value = 1;
            requestFrame();
          });
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
          const mat = new THREE.ShaderMaterial({
            vertexShader: vs, fragmentShader: fs, transparent: true, side: THREE.DoubleSide,
            uniforms: { map: { value: tex }, cover: { value: new THREE.Vector2(1, 1) }, aspect: { value: CARD_W / CARD_H }, ready: { value: 0 }, radius: { value: 0.018 } },
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.frustumCulled = false;
          scene.add(mesh);
          return { i, title: s.title, page: s.path, tex, geo, mat, mesh, rect: null };
        });

        /* ---------- layout ---------- */
        const GZ = 8;
        let W = 1;
        let H = 1;
        let asp = 1;
        let cols = 3;
        let rows = 3;
        let tanH = 0.3153;
        function resize() {
          W = window.innerWidth;
          H = window.innerHeight;
          asp = W / H;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.setSize(W, H, false);
          camera.aspect = asp;
          camera.fov = asp < 16 / 9 ? Math.atan(0.561 / asp) * 360 / Math.PI : FOV;
          camera.updateProjectionMatrix();
          tanH = Math.tan(camera.fov * Math.PI / 360);
          cols = W <= TABLET_BREAKPOINT ? 2 : 3;
          rows = Math.ceil(cards.length / cols);
        }
        resize();
        buildPath();
        function grid(i: number) {
          const vh = 2 * GZ * tanH;
          const vw = vh * asp;
          const gw = vw * (cols === 3 ? 0.66 : 0.94);
          const gap = gw * 0.017;
          const cw = (gw - gap * (cols - 1)) / cols;
          const ch = cw / (CARD_W / CARD_H);
          const rowGap = cols === 2 ? vh * 0.05 : gap * 1.6;
          const gh = ch * rows + rowGap * (rows - 1);
          const c = i % cols;
          const r = Math.floor(i / cols);
          return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + rowGap), w: cw, h: ch, vw, vh, c, r };
        }

        /* ---------- scroll ---------- */
        let target = 0;
        let p = 0;
        const readScroll = () => {
          const t = trackRef.current;
          if (!t) return;
          const scrollRange = t.offsetHeight - window.innerHeight;
          target = clamp(scrollRange > 0 ? window.scrollY / scrollRange : 0);
          requestFrame();
        };

        /* ---------- pose ---------- */
        const op = new THREE.Vector3();
        const ot = new THREE.Vector3();
        const up = new THREE.Vector3();
        const Y = new THREE.Vector3(0, 1, 0);
        const vp = new THREE.Vector3();
        function poseRibbon(c: Card, head: number, cardWidth: number, cardHeight: number, cardStep: number) {
          const pos = c.geo.attributes.position;
          const centre = head - c.i * cardStep;
          for (let iy = 0; iy <= NY; iy++) {
            for (let ix = 0; ix <= NX; ix++) {
              const k = iy * (NX + 1) + ix;
              const lu = ix / NX - 0.5;
              const lv = 0.5 - iy / NY;
              at(centre + lu * cardWidth, op, ot);
              up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
              vp.copy(op).addScaledVector(up, lv * cardHeight);
              pos.setXYZ(k, vp.x, vp.y, vp.z);
            }
          }
          pos.needsUpdate = true;
        }
        function poseGrid(c: Card, q: number) {
          const g = grid(c.i);
          const pos = c.geo.attributes.position;
          const dx = (g.c - (cols - 1) / 2) * g.vw * 0.18;
          const dy = (g.r - (rows - 1) / 2) * g.vh * 0.12;
          const ox = dx * (1 - q);
          const oy = dy * (1 - q);
          for (let iy = 0; iy <= NY; iy++) {
            for (let ix = 0; ix <= NX; ix++) {
              const k = iy * (NX + 1) + ix;
              const x = (ix / NX - 0.5) * g.w;
              const y = (0.5 - iy / NY) * g.h;
              pos.setXYZ(k, g.x + ox + x, g.y + oy + y, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI));
            }
          }
          pos.needsUpdate = true;
          c.rect = g;
        }

        const RIB_A = 0.14;
        const RIB_B = 0.63;
        let galleryVisible = false;
        function render() {
          const pp = p;
          const mobile = W <= TABLET_BREAKPOINT;
          const showGallery = mobile && (pp >= 0.28 || reducedMotion);
          const mobileGallery = galleryRef.current;
          if (mobileGallery && showGallery !== galleryVisible) {
            mobileGallery.style.visibility = showGallery ? 'visible' : 'hidden';
            mobileGallery.style.opacity = showGallery ? '1' : '0';
            mobileGallery.style.pointerEvents = showGallery ? 'auto' : 'none';
            mobileGallery.setAttribute('aria-hidden', String(!showGallery));
            mobileGallery.inert = !showGallery;
            galleryVisible = showGallery;
          }
          const run = mix(0, mobile ? 105 : 76, span(pp, 0, mobile ? 0.34 : 0.58));
          const hlA = 1 - span(pp, mobile ? 0.24 : 0.50, mobile ? 0.35 : 0.62);
          if (l2Ref.current) {
            l2Ref.current.style.transform = `translate3d(${-run}vw,0,0)`;
            l2Ref.current.style.opacity = String(hlA);
          }
          const capA = 1 - span(pp, mobile ? 0.22 : 0.45, mobile ? 0.31 : 0.55);
          if (capRef.current) {
            capRef.current.style.opacity = String(capA);
            capRef.current.style.transform = 'translate(-50%,-50%)';
          }
          const intro = 1 - span(pp, 0, 0.05);
          for (const el of [crossRef.current, glowRef.current]) {
            if (el) el.style.opacity = String(intro);
          }
          const g0 = grid(0);
          const g1 = grid(cols);
          const r01 = (g0.y - g0.h / 2 + g1.y + g1.h / 2) / 2;
          if (ruleRef.current) {
            ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
            ruleRef.current.style.top = `calc(50% - ${(r01 / g0.vh) * 100}vh)`;
          }
          if (rows > 2 && rule2Ref.current) {
            const g2 = grid(cols * 2);
            const r12 = (g1.y - g1.h / 2 + g2.y + g2.h / 2) / 2;
            rule2Ref.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
            rule2Ref.current.style.top = `calc(50% - ${(r12 / g0.vh) * 100}vh)`;
          }
          const ribA = mobile ? 0.08 : RIB_A;
          const ribB = mobile ? 0.28 : RIB_B;
          const gridTransition = mobile ? 0.07 : 0.13;
          const ribbonScale = mobile ? 1.8 : 1;
          const ribbonWidth = CARD_W * ribbonScale;
          const ribbonHeight = CARD_H * ribbonScale;
          const ribbonStep = STEP * ribbonScale;
          const pr = span(pp, ribA, ribB);
          const head = mix(0, PATH_L + cards.length * ribbonStep, pr);
          for (const c of cards) {
            if (showGallery) {
              c.mesh.visible = false;
              c.rect = null;
              continue;
            }
            const s = head - c.i * ribbonStep;
            const end = PATH_L - ribbonWidth;
            if (s < end) {
              c.mesh.visible = s > ribbonWidth;
              c.rect = null;
              if (c.mesh.visible) poseRibbon(c, head, ribbonWidth, ribbonHeight, ribbonStep);
            } else if (c.i < cols * rows) {
              const st = mix(ribA, ribB, (end + c.i * ribbonStep) / (PATH_L + cards.length * ribbonStep));
              const q = out(span(pp, st, st + gridTransition));
              c.mesh.visible = q > 0.001;
              if (c.mesh.visible) poseGrid(c, q);
            } else {
              c.mesh.visible = false;
              c.rect = null;
            }
          }
          renderer.render(scene, camera);
        }

        /* ---------- hover ---------- */
        let lastHit: Card | null = null;
        const nameEl = nameRef.current;
        const stage = stageRef.current!;
        function cardAt(clientX: number, clientY: number): Card | null {
          const nx = clientX / W - 0.5;
          const ny = 0.5 - clientY / H;
          for (const card of cards) {
            const rect = card.rect;
            if (!rect) continue;
            const x = nx * rect.vw;
            const y = ny * rect.vh;
            if (Math.abs(x - rect.x) < rect.w / 2 && Math.abs(y - rect.y) < rect.h / 2) return card;
          }
          return null;
        }
        const onPointerMove = (e: PointerEvent) => {
          if (W <= TABLET_BREAKPOINT) {
            lastHit = null;
            stage.style.cursor = '';
            if (nameEl) nameEl.style.opacity = '0';
            return;
          }
          const hit = p > 0.86 ? cardAt(e.clientX, e.clientY) : null;
          lastHit = hit;
          stage.style.cursor = hit ? 'pointer' : '';
          if (nameEl) {
            nameEl.style.opacity = hit ? '1' : '0';
            if (hit) {
              nameEl.textContent = hit.title;
              nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
            }
          }
        };
        const onClick = (event: MouseEvent) => {
          if (event.target !== canvas) return;
          if (W > TABLET_BREAKPOINT && p <= 0.86) return;
          const hit = W <= TABLET_BREAKPOINT ? cardAt(event.clientX, event.clientY) : lastHit;
          if (hit) navigate(hit.page);
        };
        stage.addEventListener('pointermove', onPointerMove);
        stage.addEventListener('click', onClick);

        /* ---------- loop ---------- */
        let raf = 0;
        let alive = true;
        const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        let reducedMotion = motionPreference.matches;
        function requestFrame() {
          if (!raf && alive) raf = requestAnimationFrame(loop);
        }
        function loop() {
          raf = 0;
          if (!alive) return;
          if (reducedMotion) {
            p = target;
          } else {
            p += (target - p) * 0.09;
            if (Math.abs(target - p) < 0.00005) p = target;
          }
          render();
          if (!reducedMotion && Math.abs(target - p) >= 0.00005) requestFrame();
        }
        const onResize = () => {
          resize();
          readScroll();
          requestFrame();
        };
        const onMotionChange = (event: MediaQueryListEvent) => {
          reducedMotion = event.matches;
          requestFrame();
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('scroll', readScroll, { passive: true });
        motionPreference.addEventListener('change', onMotionChange);
        readScroll();
        requestFrame();

        sceneCleanup = () => {
          alive = false;
          stage.style.cursor = '';
          if (nameEl) nameEl.style.opacity = '0';
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', onResize);
          window.removeEventListener('scroll', readScroll);
          motionPreference.removeEventListener('change', onMotionChange);
          stage.removeEventListener('pointermove', onPointerMove);
          stage.removeEventListener('click', onClick);
          for (const c of cards) {
            c.geo.dispose();
            c.mat.dispose();
            c.tex.dispose();
          }
          renderer.dispose();
        };
      }).catch((error: unknown) => {
        loading = false;
        if (!cancelled) {
          console.error('Unable to initialize the hero animation.', error);
          showMobileGalleryFallback();
        }
      });
    };

    initialize();

    return () => {
      cancelled = true;
      sceneCleanup?.();
    };
  }, [navigate]);

  return (
    <div id="track" ref={trackRef}>
      <main className="stage" id="stage" ref={stageRef}>
        <h1 aria-label="Marketing">
          <span className="hl" id="l2" aria-hidden="true" ref={l2Ref}><span>MARKETING</span></span>
        </h1>
        <div id="cap" ref={capRef}>
          <span className="hero-desktop-kicker">Lightning-Fast<br />Digital Growth</span>
        </div>
        <div id="glow" ref={glowRef}></div>
        <div id="cross" ref={crossRef}><i>+</i></div>
        <div id="rule" ref={ruleRef}></div>
        <div id="rule2" ref={rule2Ref}></div>
        <canvas id="gl" ref={canvasRef} aria-hidden="true"></canvas>
        <nav className="hero-mobile-gallery" ref={galleryRef} aria-label="Explore our services" aria-hidden="true" inert>
          {SERVICES.map((service, index) => (
            <Link
              className="hero-mobile-card"
              to={service.path}
              key={service.slug}
              aria-label={`Explore ${service.title}`}
            >
              <img
                src={imgUrl(service.img)}
                alt=""
                width={1920}
                height={1280}
                loading="eager"
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
              />
              <span className="hero-mobile-card-shade" aria-hidden="true" />
              <span className="hero-mobile-card-content">
                <strong>{service.title}</strong>
                <span className="hero-mobile-card-button">Explore <span aria-hidden="true">↗</span></span>
              </span>
            </Link>
          ))}
        </nav>
        <nav className="hero-service-access" aria-label="Service pages">
          {SERVICES.map((service) => (
            <Link to={service.path} key={service.slug}>{service.title}</Link>
          ))}
        </nav>
        <div id="hint" ref={hintRef}>
          <a href="#services" onClick={(e) => { e.preventDefault(); document.getElementById('services')?.scrollIntoView({ behavior: getScrollBehavior() }); }}>SERVICES</a>
          <s>/</s>
          <a href="#results" onClick={(e) => { e.preventDefault(); document.getElementById('results')?.scrollIntoView({ behavior: getScrollBehavior() }); }}>RESULTS</a>
          <s>/</s>
          <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: getScrollBehavior() }); }}>ABOUT</a>
          <s>/</s>
          <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: getScrollBehavior() }); }}>CONTACT</a>
        </div>
        <header className="top">
          <Link className="logo" to="/" aria-label="The Flash Marketing home" onClick={() => window.scrollTo({ top: 0, behavior: getScrollBehavior() })}>
            <Bolt />THE FLASH
          </Link>
          <nav className="acts">
            <a href="#" onClick={(e) => { e.preventDefault(); openModal(); }}><i></i>LET&rsquo;S TALK</a>
            <a href="#" onClick={(e) => { e.preventDefault(); openMenu(); }}>MENU<b></b></a>
          </nav>
        </header>
        <footer className="bot">
          <p className="hero-copy-desktop">We deliver high-voltage marketing strategies that electrify your brand, accelerate growth, and leave your competition in the dust.</p>
          <div className="r">
            <a href="#results" onClick={(e) => { e.preventDefault(); document.getElementById('results')?.scrollIntoView({ behavior: getScrollBehavior() }); }}>VIEW OUR WORK</a>
          </div>
        </footer>
        <div id="name" ref={nameRef}></div>
      </main>
    </div>
  );
}

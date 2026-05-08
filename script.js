gsap.registerPlugin(ScrollTrigger);
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  gsap.to(cursor, { x: mx, y: my, duration: 0.1 });
});

(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top = ry + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, .project-item, .snav-dot, .award-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    gsap.to(cursor, { width: 48, height: 48, duration: .3 });
    gsap.to(cursorRing, { width: 60, height: 60, duration: .3 });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(cursor, { width: 8, height: 8, duration: .3 });
    gsap.to(cursorRing, { width: 36, height: 36, duration: .3 });
  });
});
const hamburger = document.getElementById('hamburger');
const hamburgerClose = document.getElementById('hamburger-close');
const mobileMenu = document.getElementById('mobile-menu');

function openMenu() {
  mobileMenu.classList.add('is-open');
  hamburger.classList.add('is-open');
  document.body.classList.add('menu-open');
}
function closeMenu() {
  mobileMenu.classList.remove('is-open');
  hamburger.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

hamburger.addEventListener('click', () => {
  if (mobileMenu.classList.contains('is-open')) closeMenu();
  else openMenu();
});
hamburgerClose.addEventListener('click', closeMenu);

document.querySelectorAll('.mm-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    closeMenu();
    setTimeout(() => {
      const target = document.getElementById(targetId);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 600);
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) closeMenu();
});

const canvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.75;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0906);
scene.fog = new THREE.Fog(0x0a0906, 60, 200);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 600);

scene.add(new THREE.AmbientLight(0xd4cfc5, 0.5));
const sun = new THREE.DirectionalLight(0xfff5e0, 2.2);
sun.position.set(80, 120, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 500;
sun.shadow.camera.left = sun.shadow.camera.bottom = -100;
sun.shadow.camera.right = sun.shadow.camera.top = 100;
scene.add(sun);

const sky = new THREE.DirectionalLight(0x6090b0, 0.8);
sky.position.set(-60, 80, -40);
scene.add(sky);

const bounce = new THREE.HemisphereLight(0xfff0d0, 0x302820, 0.4);
scene.add(bounce);

const pCount = 1500;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  pPos[i * 3] = (Math.random() - .5) * 180;
  pPos[i * 3 + 1] = Math.random() * 80 + 2;
  pPos[i * 3 + 2] = (Math.random() - .5) * 180;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
  color: 0xd4cfc5, size: .18, transparent: true, opacity: .18
}));
scene.add(particles);

const camPath = [
  { pos: new THREE.Vector3(0, 18, 90), look: new THREE.Vector3(0, 10, 0) },
  { pos: new THREE.Vector3(-55, 55, 55), look: new THREE.Vector3(0, 5, 0) },
  { pos: new THREE.Vector3(20, 90, 10), look: new THREE.Vector3(0, 0, 0) },
  { pos: new THREE.Vector3(70, 25, -30), look: new THREE.Vector3(0, 12, 0) },
];

function lerpV3(out, a, b, t) {
  out.x = a.x + (b.x - a.x) * t;
  out.y = a.y + (b.y - a.y) * t;
  out.z = a.z + (b.z - a.z) * t;
}

const ldFill = document.getElementById('ld-fill');
const ldNum = document.getElementById('ld-num');
const ldStatus = document.getElementById('ld-status');

let fakeP = 0;
const fakeInt = setInterval(() => {
  fakeP += Math.random() * 4 + 1;
  if (fakeP > 88) fakeP = 88;
  ldFill.style.width = fakeP + '%';
  ldNum.textContent = Math.floor(fakeP);
}, 80);

const dracoLoader = new THREE.DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');

const loader = new THREE.GLTFLoader();
loader.setDRACOLoader(dracoLoader);

let cityModel = null;
let modelLoaded = false;

loader.load(
  'procedural_city_4.glb',

  (gltf) => {
    clearInterval(fakeInt);
    ldFill.style.width = '100%';
    ldNum.textContent = '100';
    ldStatus.textContent = 'Ready.';
    modelLoaded = true;

    cityModel = gltf.scene;

    const box = new THREE.Box3().setFromObject(cityModel);
    const centre = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    cityModel.position.sub(centre);
    cityModel.position.y += size.y * 0.5;

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 120;
    const scale = targetSize / maxDim;
    cityModel.scale.setScalar(scale);

    cityModel.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(m => {
            if (m.color) m.color.multiplyScalar(0.82);
            m.envMapIntensity && (m.envMapIntensity = 0.4);
          });
        }
      }
    });

    scene.add(cityModel);
    camera.position.copy(camPath[0].pos);
    camera.lookAt(camPath[0].look);
    setTimeout(() => runReveal(), 200);
  },

  (xhr) => {
    if (xhr.lengthComputable) {
      const p = (xhr.loaded / xhr.total) * 88;
      if (p > fakeP) {
        fakeP = p;
        ldFill.style.width = p + '%';
        ldNum.textContent = Math.floor(p);
      }
      ldStatus.textContent = `Loading model… ${Math.floor(p)}%`;
    }
  },

  (err) => {
    console.error('GLB load error:', err);
    ldStatus.textContent = 'Model not found — check filename.';
  }
);
let scrollProg = 0;
let lerpedProg = 0;
let time = 0;
const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();

let philosophyEnd = 0;
function calcPhilosophyEnd() {
  const phi = document.getElementById('philosophy');
  if (phi) {
    philosophyEnd = (phi.offsetTop + phi.offsetHeight) /
                    (document.documentElement.scrollHeight - window.innerHeight);
  }
}
window.addEventListener('load', calcPhilosophyEnd);
window.addEventListener('resize', calcPhilosophyEnd);
setTimeout(calcPhilosophyEnd, 1000);

window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProg = window.scrollY / max;
  document.getElementById('progress').style.width = (scrollProg * 100) + '%';
  document.getElementById('vid-prog-fill').style.width = (scrollProg * 100) + '%';
}, { passive: true });

(function renderLoop() {
  requestAnimationFrame(renderLoop);
  time += 0.006;
  lerpedProg += (scrollProg - lerpedProg) * 0.035;

  if (modelLoaded) {

    const animProg = philosophyEnd > 0
      ? Math.min(lerpedProg / philosophyEnd, 1)
      : lerpedProg;

    const totalStops = camPath.length - 1;
    const t = animProg * totalStops;
    const i0 = Math.min(Math.floor(t), totalStops - 1);
    const i1 = Math.min(i0 + 1, totalStops);
    const f = t - i0;
    const sf = f * f * (3 - 2 * f);

    lerpV3(_pos, camPath[i0].pos, camPath[i1].pos, sf);
    lerpV3(_look, camPath[i0].look, camPath[i1].look, sf);
    _pos.x += Math.sin(time * .22) * 0.8;
    _pos.y += Math.sin(time * .18) * 0.4;

    camera.position.copy(_pos);
    camera.lookAt(_look);
    if (cityModel) cityModel.rotation.y = Math.sin(time * .05) * .012;
  }

  particles.rotation.y = time * 0.008;

  renderer.render(scene, camera);
})();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function runReveal() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.inOut' } });

  tl.to('#loader .ld-num, #loader .ld-logo, #loader .ld-track, #loader .ld-status', {
    opacity: 0, y: -8, duration: .3, ease: 'power2.in'
  });
  tl.to('#loader', {
    scaleY: 0, transformOrigin: 'bottom center',
    duration: .85, ease: 'power4.inOut'
  }, '+=.05');
  tl.set('#loader', { display: 'none' });

  tl.to('.c-panel', {
    scaleY: 0,
    transformOrigin: 'top center',
    duration: 1.05,
    stagger: { amount: .25, from: 'center' },
    ease: 'power4.inOut'
  }, '-=.45');

  tl.from('#bg-canvas', {
    scale: 1.15,
    filter: 'brightness(0) blur(6px)',
    duration: 1.8, ease: 'power3.out'
  }, '-=.65');

  tl.to('#main-nav', { opacity: 1, duration: .8, ease: 'power2.out' }, '-=1.3');
  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: .7 }, '-=.9');
  tl.to('.hero-headline .hline', {
    y: '0%', opacity: 1,
    duration: 1.05, stagger: .12,
    ease: 'power4.out'
  }, '-=.65');
  tl.to('.hero-sub', { opacity: 1, y: 0, duration: .8, ease: 'power2.out' }, '-=.5');
  tl.to('.hero-scroll', { opacity: 1, duration: .6 }, '-=.35');
  tl.to('.scroll-line', { scaleX: 1, duration: .9, ease: 'power2.inOut' }, '-=.35');
  tl.to('.hero-number', { opacity: 1, duration: .5 }, '-=.2');
  tl.call(() => { document.getElementById('section-nav').classList.add('visible'); });
}

const secIds = ['hero', 'about', 'projects', 'philosophy', 'process', 'awards', 'contact'];
const secEls = secIds.map(id => document.getElementById(id));
const snavDots = document.querySelectorAll('.snav-dot');

secEls.forEach(el => el && new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const i = secIds.indexOf(e.target.id);
      if (i !== -1) snavDots.forEach((d, j) => d.classList.toggle('active', j === i));
    }
  });
}, { threshold: .45 }).observe(el));

function goTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

function sr(el, extra = {}) {
  gsap.to(el, {
    scrollTrigger: { trigger: el, start: 'top 78%', toggleActions: 'play none none none' },
    opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', ...extra
  });
}

sr('.about-heading', { duration: 1.3 });
sr('.about-stat', { delay: .4 });
document.querySelectorAll('.about-text').forEach((el, i) => sr(el, { delay: .3 + i * .18 }));
sr('.about-link', { delay: .6 });

sr('.projects-title', { duration: 1.1 });
gsap.to('.projects-count', {
  scrollTrigger: { trigger: '.projects-count', start: 'top 82%' },
  opacity: 1, duration: 1, delay: .2
});
document.querySelectorAll('.project-item').forEach((el, i) => {
  gsap.to(el, {
    scrollTrigger: { trigger: el, start: 'top 87%' },
    opacity: 1, y: 0, duration: .85, delay: i * .1, ease: 'power3.out'
  });
});

sr('.philosophy-quote', { duration: 1.4 });
sr('.philosophy-attr', { delay: .4 });

sr('.process-heading', { duration: 1.2 });
sr('.process-intro', { delay: .25 });
document.querySelectorAll('.process-step').forEach((el, i) => {
  gsap.to(el, {
    scrollTrigger: { trigger: el, start: 'top 85%' },
    opacity: 1, y: 0, duration: .9, delay: i * .12, ease: 'power3.out'
  });
});
sr('.awards-heading', { duration: 1.2 });
document.querySelectorAll('.award-item').forEach((el, i) => {
  gsap.to(el, {
    scrollTrigger: { trigger: el, start: 'top 88%' },
    opacity: 1, y: 0, duration: .8,
    delay: (i % 2) * .1 + Math.floor(i / 2) * .05,
    ease: 'power3.out'
  });
});

sr('.contact-heading', { duration: 1.2 });
sr('.contact-row', { delay: .28 });
gsap.to('.hero-headline', {
  scrollTrigger: { trigger: '#hero', scrub: 1.6, start: 'top top', end: 'bottom top' },
  y: -100, opacity: 0
});
gsap.to('.hero-eyebrow', {
  scrollTrigger: { trigger: '#hero', scrub: 1.1, start: 'top top', end: 'bottom top' },
  y: -55, opacity: 0
});
gsap.to('.hero-sub', {
  scrollTrigger: { trigger: '#hero', scrub: 1.3, start: 'top top', end: 'bottom top' },
  y: -70, opacity: 0
});
gsap.to('.hero-scroll', {
  scrollTrigger: { trigger: '#hero', scrub: .8, start: 'top top', end: '35% top' },
  opacity: 0
});
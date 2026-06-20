import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/* ═══════════════════════════════════════════
   ADDICTION TATTOO — MICRODEMO PRIVADA
   Lima, Perú | Mobile-first conversion landing
   ═══════════════════════════════════════════ */

/* ─── Hero Three.js Effect ─── */
function DriftingGridEngine() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.FogExp2(0x050505, 0.0015);

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Bloom post-processing
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.9, 0.3, 0.0
    );
    composer.addPass(bloomPass);

    // Grid group
    const gridGroup = new THREE.Group();
    scene.add(gridGroup);

    const planes: THREE.Mesh[] = [];
    const colors = [0xff0000, 0xffffff, 0x444444, 0xC1121F, 0x780000];
    const geometry = new THREE.BoxGeometry(0.05, 10, 0.05);

    for (let i = 0; i < 120; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const material = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: Math.random() * 0.5 + 0.2,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = (Math.random() - 0.5) * 50;
      mesh.position.y = (Math.random() - 0.5) * 20;
      mesh.position.z = (Math.random() - 0.5) * 40;
      mesh.userData.speed = Math.random() * 0.02 + 0.005;
      gridGroup.add(mesh);
      planes.push(mesh);
    }

    // Horizontal lasers
    const laserGeo = new THREE.BoxGeometry(15, 0.02, 0.02);
    for (let i = 0; i < 30; i++) {
      const laserMat = new THREE.MeshBasicMaterial({
        color: 0xC1121F,
        transparent: true,
        opacity: Math.random() * 0.3 + 0.05,
      });
      const laser = new THREE.Mesh(laserGeo, laserMat);
      laser.position.x = (Math.random() - 0.5) * 30;
      laser.position.y = (Math.random() - 0.5) * 15;
      laser.position.z = (Math.random() - 0.5) * 40;
      laser.userData.speed = Math.random() * 0.015 + 0.008;
      gridGroup.add(laser);
      planes.push(laser);
    }

    let animationId: number;
    const startTime = Date.now();

    const observer = new IntersectionObserver(
      ([entry]) => { isVisibleRef.current = entry.isIntersecting; },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;

      const time = Date.now() - startTime;

      for (let i = planes.length - 1; i >= 0; i--) {
        const plane = planes[i];
        plane.position.z -= plane.userData.speed;
        if (plane.position.z < -15) {
          plane.position.z = 20;
          plane.userData.speed = Math.random() * 0.02 + 0.005;
        }
      }

      gridGroup.rotation.y = Math.sin(time * 0.0002) * 0.05;
      camera.position.x = Math.sin(time * 0.0005) * 0.5;
      camera.position.y = Math.cos(time * 0.0003) * 0.2;
      camera.lookAt(0, 0, 0);

      composer.render();
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      composer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      renderer.dispose();
      geometry.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />;
}

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ─── Data ─── */
const TATTOO_IMAGES = [
  { src: '/images/tattoo-buho-color.jpg', label: 'Realismo a color', style: 'Realismo' },
  { src: '/images/tattoo-relojes.jpg', label: 'Relojes mecánicos', style: 'Realismo' },
  { src: '/images/tattoo-dragon.jpg', label: 'Dragón estilo ilustración', style: 'Ilustración' },
  { src: '/images/tattoo-serpiente-espada.jpg', label: 'Serpiente y espada', style: 'Blackwork' },
  { src: '/images/tattoo-peces-koi.jpg', label: 'Peces koi tradicional', style: 'Tradicional japonés' },
  { src: '/images/tattoo-ojo-manos.jpg', label: 'Ojo místico', style: 'Blackwork' },
  { src: '/images/tattoo-charmander.jpg', label: 'Charmander', style: 'Anime / Color' },
  { src: '/images/tattoo-perro.jpg', label: 'Retrato realista', style: 'Realismo' },
  { src: '/images/tattoo-flor-acuarela.jpg', label: 'Flor acuarela', style: 'Acuarela' },
  { src: '/images/tattoo-ojo-surrealista.jpg', label: 'Ojo surrealista', style: 'Fine line' },
];

const STYLE_TAGS = [
  'Blackwork', 'Fine line', 'Realismo', 'Lettering', 'Color',
  'Anime', 'Minimal', 'Tradicional', 'Neotradicional', 'Acuarela'
];

const STEPS = [
  { num: '01', title: 'Envía tu idea', desc: 'Cuéntanos qué tienes en mente. Puede ser una descripción, una foto o simplemente una vaga idea.' },
  { num: '02', title: 'Comparte referencias', desc: 'Envía imágenes de inspiración, estilos que te gusten o referencias visuales por WhatsApp.' },
  { num: '03', title: 'Indica zona y tamaño', desc: 'Dinos en qué parte del cuerpo quieres el tattoo y el tamaño aproximado para una mejor orientación.' },
  { num: '04', title: 'Coordinamos detalles', desc: 'Te orientamos sobre el diseño, tiempo estimado y disponibilidad de agenda.' },
  { num: '05', title: 'Agenda tu cita', desc: 'Confirmamos fecha y hora. Listo para convertir tu idea en una pieza única.' },
];

const FAQS = [
  { q: '¿Cómo cotizo un tattoo?', a: 'Escríbenos por WhatsApp al +51 992 566 143 con tu idea, referencias visuales y la zona del cuerpo donde quieres el tattoo. Te orientamos con una cotización aproximada.' },
  { q: '¿Qué debo enviar por WhatsApp?', a: 'Cuanto más clara sea tu idea, mejor. Puedes enviar descripciones, fotos de referencia, el estilo que te gusta, y la ubicación/tamaño deseado.' },
  { q: '¿Puedo llevar una referencia?', a: 'Sí, totalmente. Las referencias visuales nos ayudan a entender exactamente lo que buscas y a crear un diseño personalizado.' },
  { q: '¿Hacen piercing?', a: 'Sí, también ofrecemos servicio de body piercing. Escríbenos por WhatsApp para consultar disponibilidad, zonas y joyería.' },
  { q: '¿Cómo confirmo mi cita?', a: 'Una vez coordinados los detalles del diseño, te indicamos la disponibilidad de agenda y confirmamos tu cita por WhatsApp.' },
  { q: '¿Dónde están ubicados?', a: 'Estamos en Lima, Perú. La dirección exacta se confirma al agendar tu cita por WhatsApp.' },
];

/* ─── FAQ Accordion Item ─── */
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-item">
      <div className="faq-question" onClick={() => setOpen(!open)}>
        <span>{question}</span>
        <span style={{ fontSize: '1.25rem', transition: 'transform 0.3s', transform: open ? 'rotate(45deg)' : 'rotate(0)' }}>+</span>
      </div>
      <div className={`faq-answer ${open ? 'open' : ''}`}>{answer}</div>
    </div>
  );
}

/* ─── Main App ─── */
export default function App() {
  useScrollReveal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHeroLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const scrollTo = useCallback((id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const WA_LINK = 'https://wa.me/51992566143';
  const WA_TATTOO = 'https://wa.me/51992566143?text=Hola%20Addiction%20Tattoo%2C%20quiero%20cotizar%20un%20tattoo.%20Mi%20idea%20es%3A';
  const WA_PIERCING = 'https://wa.me/51992566143?text=Hola%20Addiction%20Tattoo%2C%20quiero%20consultar%20por%20piercing.';
  const INSTAGRAM = 'https://www.instagram.com/addiction.tattoo.lima.peru/';

  return (
    <div style={{ backgroundColor: '#050505', minHeight: '100vh' }}>
      {/* ═══════ NAVIGATION ═══════ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'linear-gradient(to bottom, rgba(5,5,5,0.9) 0%, transparent 100%)',
        backdropFilter: 'blur(8px)',
      }}>
        <button onClick={() => scrollTo('hero')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <img src="/images/logo-addiction.jpg" alt="Addiction Tattoo" style={{ height: 44, borderRadius: '50%' }} />
        </button>

        {/* Desktop nav */}
        <div className="hidden md:flex" style={{ gap: 32, alignItems: 'center' }}>
          {[
            { label: 'Trabajos', id: 'trabajos' },
            { label: 'Estilos', id: 'estilos' },
            { label: 'Cotizar', id: 'cotizar' },
            { label: 'Piercing', id: 'piercing' },
            { label: 'Preguntas', id: 'faq' },
            { label: 'Contacto', id: 'contacto' },
          ].map((item) => (
            <button key={item.id} onClick={() => scrollTo(item.id)} style={{
              background: 'none', border: 'none', color: '#B8B8B8', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', fontWeight: 500,
              textTransform: 'uppercase', letterSpacing: '0.08em', transition: 'color 0.3s',
            }} onMouseEnter={(e) => (e.currentTarget.style.color = '#C1121F')} onMouseLeave={(e) => (e.currentTarget.style.color = '#B8B8B8')}>
              {item.label}
            </button>
          ))}
          <a href={WA_TATTOO} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.75rem' }}>
            Cotizar
          </a>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F5F5F5' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileOpen ? (
              <><path d="M18 6L6 18M6 6l12 12" /></>
            ) : (
              <><path d="M3 12h18M3 6h18M3 18h18" /></>
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile nav overlay */}
      {mobileOpen && (
        <div className="mobile-nav-overlay md:hidden">
          {[
            { label: 'Trabajos', id: 'trabajos' },
            { label: 'Estilos', id: 'estilos' },
            { label: 'Cotizar', id: 'cotizar' },
            { label: 'Piercing', id: 'piercing' },
            { label: 'Preguntas', id: 'faq' },
            { label: 'Contacto', id: 'contacto' },
          ].map((item) => (
            <button key={item.id} onClick={() => scrollTo(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* ═══════ HERO SECTION ═══════ */}
      <section id="hero" style={{ position: 'relative', height: '100vh', minHeight: 600, overflow: 'hidden' }}>
        <DriftingGridEngine />

        {/* Hero vignette overlay */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2,
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(5,5,5,0.4) 100%)',
          pointerEvents: 'none',
        }} />

        {/* Hero content */}
        <div style={{
          position: 'relative', zIndex: 3, height: '100%', display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center', padding: '0 24px',
          opacity: heroLoaded ? 1 : 0,
          transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 1.5s ease, transform 1.5s ease',
        }}>
          <div className="section-label" style={{ marginBottom: 20 }}>Tattoo Studio — Lima, Perú</div>
          <h1 className="font-display" style={{
            fontSize: 'clamp(3rem, 10vw, 7rem)', lineHeight: 0.95, color: '#F5F5F5',
            marginBottom: 16, textShadow: '0 0 60px rgba(193,18,31,0.15)',
          }}>
            ADDICTION<br />TATTOO
          </h1>
          <p style={{
            fontFamily: 'Inter, sans-serif', fontSize: 'clamp(0.9375rem, 2vw, 1.125rem)',
            color: '#A0A0A0', maxWidth: 480, marginBottom: 40, lineHeight: 1.6,
          }}>
            Convierte tu idea en una pieza única.<br />
            Trabajos personalizados, estilos visuales y cotización directa por WhatsApp.
          </p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href={WA_TATTOO} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Cotizar por WhatsApp
            </a>
            <button onClick={() => scrollTo('trabajos')} className="btn-secondary">
              Ver trabajos
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', zIndex: 3,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          opacity: heroLoaded ? 0.5 : 0, transition: 'opacity 1.5s ease 0.5s',
        }}>
          <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#B8B8B8' }}>Scroll</span>
          <div style={{ width: 1, height: 32, background: 'linear-gradient(to bottom, #C1121F, transparent)', animation: 'pulse 2s infinite' }} />
        </div>
      </section>

      {/* ═══════ TATTOO WORKS ═══════ */}
      <section id="trabajos" className="section-padding" style={{ backgroundColor: '#050505' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 60 }}>
            <div className="section-label">Portafolio</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 16 }}>
              TRABAJOS<br />SELECCIONADOS
            </h2>
            <div className="divider" style={{ marginBottom: 16 }} />
            <p style={{ color: '#A0A0A0', fontSize: '0.9375rem', maxWidth: 500 }}>
              Cada pieza es un trabajo personalizado. Explora trabajos seleccionados del estudio.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16,
          }}>
            {TATTOO_IMAGES.map((img, i) => (
              <div key={i} className={`gallery-item reveal reveal-delay-${Math.min(i % 5 + 1, 5)}`} style={{
                aspectRatio: i === 0 || i === 4 ? '3/4' : i === 2 || i === 6 ? '4/3' : '1/1',
              }}>
                <img src={img.src} alt={img.label} loading="lazy" />
                <div className="gallery-label">
                  <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1rem', color: '#F5F5F5', letterSpacing: '0.03em' }}>{img.label}</span>
                  <span style={{ display: 'block', fontSize: '0.6875rem', color: '#C1121F', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>{img.style}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ ESTILOS ═══════ */}
      <section id="estilos" className="section-padding" style={{ backgroundColor: '#121212' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 48 }}>
            <div className="section-label">Nuestros Estilos</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 24 }}>
              EXPLORA TU<br />ESTILO
            </h2>
          </div>

          <div className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 48 }}>
            {STYLE_TAGS.map((tag) => (
              <span key={tag} className="style-tag">{tag}</span>
            ))}
          </div>

          <div className="reveal" style={{
            backgroundColor: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 2,
            padding: '40px', maxWidth: 700,
          }}>
            <p style={{ color: '#B8B8B8', fontSize: '1rem', lineHeight: 1.7, marginBottom: 24 }}>
              No necesitas tener todo decidido. Envíanos tu idea, una referencia o el estilo que te gusta y te orientamos por WhatsApp.
            </p>
            <a href={WA_TATTOO} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Enviar mi idea
            </a>
          </div>
        </div>
      </section>

      {/* ═══════ CÓMO COTIZAR ═══════ */}
      <section id="cotizar" className="section-padding" style={{ backgroundColor: '#050505' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 60, textAlign: 'center' }}>
            <div className="section-label">Proceso</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 16 }}>
              CÓMO COTIZAR<br />TU TATTOO
            </h2>
            <p style={{ color: '#A0A0A0', fontSize: '0.9375rem' }}>
              Mientras más clara sea tu idea, más rápida será la orientación.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20,
          }}>
            {STEPS.map((step, i) => (
              <div key={i} className={`step-card reveal reveal-delay-${Math.min(i + 1, 5)}`}>
                <div className="step-number">{step.num}</div>
                <h3 className="font-display" style={{ fontSize: '1.25rem', color: '#F5F5F5', marginBottom: 8 }}>{step.title}</h3>
                <p style={{ color: '#A0A0A0', fontSize: '0.8125rem', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="reveal" style={{ textAlign: 'center', marginTop: 48 }}>
            <a href={WA_TATTOO} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ fontSize: '1rem', padding: '1.125rem 2.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Cotizar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ═══════ PIERCING (SECUNDARIO) ═══════ */}
      <section id="piercing" className="section-padding" style={{ backgroundColor: '#0a0a0a' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 40 }}>
            <div className="section-label" style={{ color: '#B8B8B8' }}>Servicio Secundario</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 16 }}>
              TAMBIÉN HACEMOS<br />PIERCING
            </h2>
            <p style={{ color: '#A0A0A0', fontSize: '0.9375rem', maxWidth: 500 }}>
              Consulta disponibilidad, zona, joyería y cuidados por WhatsApp.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
            <div className="gallery-item reveal" style={{ aspectRatio: '1/1' }}>
              <img src="/images/piercing-helix.jpg" alt="Piercing helix" loading="lazy" />
              <div className="gallery-label">
                <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1rem', color: '#F5F5F5' }}>Piercing work</span>
              </div>
            </div>
          </div>

          <div className="reveal">
            <a href={WA_PIERCING} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Consultar piercing
            </a>
          </div>
        </div>
      </section>

      {/* ═══════ PROMOS ═══════ */}
      <section className="section-padding" style={{ backgroundColor: '#050505' }}>
        <div className="container-landing">
          <div className="reveal" style={{
            background: 'linear-gradient(135deg, #121212 0%, #1a0a0a 100%)',
            border: '1px solid #2B2B2B', borderRadius: 2, padding: '48px',
            textAlign: 'center', maxWidth: 700, margin: '0 auto',
          }}>
            <div className="section-label">Campañas</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 16 }}>
              PROMOS Y FLASH<br />DISPONIBLES
            </h2>
            <p style={{ color: '#A0A0A0', fontSize: '0.9375rem', lineHeight: 1.6, marginBottom: 32 }}>
              Las promociones cambian según disponibilidad. Escríbenos para consultar campañas activas.
            </p>
            <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Consultar promos
            </a>
          </div>
        </div>
      </section>

      {/* ═══════ FAQ ═══════ */}
      <section id="faq" className="section-padding" style={{ backgroundColor: '#121212' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 48 }}>
            <div className="section-label">Preguntas frecuentes</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', color: '#F5F5F5', lineHeight: 1 }}>
              ¿DUDAS?<br />TE AYUDAMOS
            </h2>
          </div>

          <div className="reveal" style={{ maxWidth: 700 }}>
            {FAQS.map((faq, i) => (
              <FaqItem key={i} question={faq.q} answer={faq.a} />
            ))}
          </div>

          <div className="reveal" style={{ marginTop: 40, padding: '24px', backgroundColor: '#0a0a0a', borderRadius: 2, border: '1px solid #1a1a1a', maxWidth: 700 }}>
            <p style={{ color: '#808080', fontSize: '0.8125rem', lineHeight: 1.6 }}>
              Las indicaciones finales de cuidado deben ser confirmadas por el equipo del estudio.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════ UBICACIÓN Y CONTACTO ═══════ */}
      <section id="contacto" className="section-padding" style={{ backgroundColor: '#050505' }}>
        <div className="container-landing">
          <div className="reveal" style={{ marginBottom: 48 }}>
            <div className="section-label">Contacto</div>
            <h2 className="font-display" style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', color: '#F5F5F5', lineHeight: 1 }}>
              HABLEMOS
            </h2>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24,
          }}>
            {/* WhatsApp */}
            <div className="reveal reveal-delay-1" style={{ backgroundColor: '#121212', border: '1px solid #1a1a1a', borderRadius: 2, padding: '32px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="#25D366" style={{ marginBottom: 16 }}>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <h3 className="font-display" style={{ fontSize: '1.25rem', color: '#F5F5F5', marginBottom: 8 }}>WhatsApp</h3>
              <p style={{ color: '#A0A0A0', fontSize: '0.875rem', marginBottom: 16 }}>+51 992 566 143</p>
              <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.75rem' }}>
                Escribir por WhatsApp
              </a>
            </div>

            {/* Instagram */}
            <div className="reveal reveal-delay-2" style={{ backgroundColor: '#121212', border: '1px solid #1a1a1a', borderRadius: 2, padding: '32px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="#E1306C" style={{ marginBottom: 16 }}>
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
              <h3 className="font-display" style={{ fontSize: '1.25rem', color: '#F5F5F5', marginBottom: 8 }}>Instagram</h3>
              <p style={{ color: '#A0A0A0', fontSize: '0.875rem', marginBottom: 16 }}>@addiction.tattoo.lima.peru</p>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ padding: '0.6rem 1.2rem', fontSize: '0.75rem' }}>
                Abrir Instagram
              </a>
            </div>

            {/* Ubicación */}
            <div className="reveal reveal-delay-3" style={{ backgroundColor: '#121212', border: '1px solid #1a1a1a', borderRadius: 2, padding: '32px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C1121F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 16 }}>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <h3 className="font-display" style={{ fontSize: '1.25rem', color: '#F5F5F5', marginBottom: 8 }}>Ubicación</h3>
              <p style={{ color: '#A0A0A0', fontSize: '0.875rem' }}>Lima, Perú</p>
              <p style={{ color: '#808080', fontSize: '0.75rem', marginTop: 8 }}>Dirección exacta se confirma por WhatsApp</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ CTA FINAL ═══════ */}
      <section style={{ backgroundColor: '#121212', padding: '100px 24px', textAlign: 'center' }}>
        <div className="container-landing">
          <div className="reveal">
            <h2 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#F5F5F5', lineHeight: 1, marginBottom: 20 }}>
              TU PRÓXIMA PIEZA<br />EMPIEZA CON UNA IDEA
            </h2>
            <p style={{ color: '#A0A0A0', fontSize: '1rem', marginBottom: 40 }}>
              Escríbenos y cotiza por WhatsApp.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              <a href={WA_TATTOO} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Cotizar tattoo
              </a>
              <a href={WA_PIERCING} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Consultar piercing
              </a>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Ver Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer style={{ backgroundColor: '#050505', borderTop: '1px solid #1a1a1a', padding: '40px 24px' }}>
        <div className="container-landing" style={{ textAlign: 'center' }}>
          <img src="/images/logo-addiction.jpg" alt="Addiction Tattoo" style={{ height: 48, borderRadius: '50%', marginBottom: 24, opacity: 0.6 }} />

          <p style={{ color: '#808080', fontSize: '0.75rem', lineHeight: 1.8, maxWidth: 600, margin: '0 auto 24px' }}>
            <strong style={{ color: '#A0A0A0' }}>Demo no oficial.</strong> Imágenes usadas solo como referencia visual para propuesta privada.
            En producción se usarán únicamente fotos, textos y datos autorizados por Addiction Tattoo.
            Datos pendientes de validación. Noindex.
          </p>

          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
            <a href={WA_LINK} target="_blank" rel="noopener noreferrer" style={{ color: '#808080', fontSize: '0.75rem', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#C1121F')} onMouseLeave={(e) => (e.currentTarget.style.color = '#808080')}>
              WhatsApp
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" style={{ color: '#808080', fontSize: '0.75rem', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#C1121F')} onMouseLeave={(e) => (e.currentTarget.style.color = '#808080')}>
              Instagram
            </a>
          </div>

          <p style={{ color: '#555', fontSize: '0.6875rem' }}>
            Addiction Tattoo Lima Perú &copy; {new Date().getFullYear()} — Demo privada
          </p>
        </div>
      </footer>

      {/* ═══════ FLOATING WHATSAPP BUTTON ═══════ */}
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="fab-whatsapp" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      </a>
    </div>
  );
}

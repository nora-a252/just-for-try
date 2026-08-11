import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lottie from 'lottie-react';
import { photos, secretNotes } from './data/memories';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

/* ================================================================
   Three.js Background — fireflies / sparkles
   ================================================================ */
function FireflyParticles({ count = 120 }) {
  const meshRef = useRef();
  const positions = useRef(
    Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.5) * 14,
      z: (Math.random() - 0.5) * 6,
      speed: 0.2 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      size: 0.03 + Math.random() * 0.06,
      color: ['#ffde59', '#ffb3c6', '#cdb4db', '#a2d2ff', '#ffffff'][Math.floor(Math.random() * 5)],
    }))
  ).current;

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const geom = meshRef.current.geometry;
    const arr = geom.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const p = positions[i];
      const i3 = i * 3;
      arr[i3]     = p.x + Math.sin(t * p.speed + p.phase) * 0.6;
      arr[i3 + 1] = p.y + Math.cos(t * p.speed * 0.7 + p.phase) * 0.5;
      arr[i3 + 2] = p.z + Math.sin(t * 0.3 + p.phase) * 0.4;
    }
    geom.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={new Float32Array(positions.flatMap(p => [p.x, p.y, p.z]))}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors={false}
        color="#ffde59"
        transparent
        opacity={0.7}
        blending={2}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function ThreeBackground() {
  return (
    <Canvas
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
      camera={{ position: [0, 0, 6], fov: 60 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: false }}
    >
      <ambientLight intensity={0.4} />
      <FireflyParticles count={100} />
    </Canvas>
  );
}

/* ================================================================
   Floating Photo Card
   ================================================================ */
function FloatingPhoto({ photo, index, onClick }) {
  return (
    <motion.div
      className={`floating-photo photo-${photo.sway}`}
      data-depth={photo.depth}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.8, delay: index * 0.2, ease: 'easeOut' }}
      whileHover={{
        scale: 1.08,
        filter: 'drop-shadow(0 14px 36px rgba(255,143,171,0.5))',
        zIndex: 10,
      }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(photo)}
      style={{ animationDelay: `${index * 0.7}s` }}
    >
      <div className="photo-frame">
        <img src={photo.src} alt={photo.title} />
      </div>
      <div className="photo-sparkle">✨</div>
    </motion.div>
  );
}

/* ================================================================
   Photo Modal
   ================================================================ */
function PhotoModal({ photo, onClose }) {
  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-content"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>✕</button>
        <img src={photo.src} alt={photo.title} />
        <div className="modal-info">
          <h3>{photo.title}</h3>
          <p>{photo.date}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ================================================================
   Scroll Hint Arrow
   ================================================================ */
function ScrollHint() {
  return (
    <motion.div
      className="scroll-hint"
      animate={{ y: [0, 12, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <span>↓</span>
      <span>scroll</span>
    </motion.div>
  );
}

/* ================================================================
   Secret Note Card
   ================================================================ */
function SecretNote({ note, index }) {
  return (
    <motion.div
      className="secret-note"
      initial={{ opacity: 0, scale: 0.7, rotate: note.rotation * 2, y: 80 }}
      whileInView={{ opacity: 1, scale: 1, rotate: note.rotation, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: index * 0.25, ease: [0.34, 1.56, 0.64, 1] }}
      whileHover={{ scale: 1.06, rotate: 0, boxShadow: '0 12px 32px rgba(0,0,0,0.1)' }}
      style={{
        background: note.color,
        borderColor: note.border,
        color: note.textColor,
      }}
    >
      <div className="note-tape">📎</div>
      <p>{note.text}</p>
    </motion.div>
  );
}

/* ================================================================
   Me & You — Yellow Polka Dot Cream Text
   ================================================================ */
function MeAndYou() {
  return (
    <motion.div
      className="me-and-you-wrap"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <span className="me-and-you-cream">Me&You</span>
      <div className="ribbon-divider">
        <span className="ribbon-line" />
        <span className="ribbon-bow">
          <svg viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 10 Q6 2, 10 10 Q14 18, 14 10 Q14 2, 18 10 Q22 18, 26 10"
                  stroke="#ffde59" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <circle cx="14" cy="10" r="3.5" fill="#ffe680" opacity="0.7"/>
          </svg>
        </span>
        <span className="ribbon-line" />
      </div>
    </motion.div>
  );
}

/* ================================================================
   Sparkle Cursor Trail
   ================================================================ */
function useSparkleTrail() {
  useEffect(() => {
    const handleMove = (e) => {
      if (Math.random() > 0.6) {
        const spark = document.createElement('span');
        spark.className = 'cursor-sparkle';
        spark.textContent = ['✨', '💛', '⭐', '💕', '🫧'][Math.floor(Math.random() * 5)];
        spark.style.left = e.clientX + 'px';
        spark.style.top = e.clientY + 'px';
        document.body.appendChild(spark);
        requestAnimationFrame(() => {
          spark.style.transform = `translateY(-40px) scale(0)`;
          spark.style.opacity = '0';
        });
        setTimeout(() => spark.remove(), 900);
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
    };
  }, []);
}

/* ================================================================
   MAIN APP — Secret Space
   ================================================================ */
export default function App() {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const heroRef = useRef(null);
  const cloudRef = useRef(null);
  const notesRef = useRef(null);
  const closingRef = useRef(null);

  useSparkleTrail();

  // GSAP ScrollTrigger — parallax for floating photos
  useEffect(() => {
    const photos = document.querySelectorAll('.floating-photo');
    photos.forEach((el) => {
      const depth = parseFloat(el.dataset.depth) || 2;
      gsap.fromTo(el,
        { y: 0 },
        {
          y: -40 * depth,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('.memory-cloud'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  return (
    <div className="secret-space">
      {/* Fixed 3D Background */}
      <ThreeBackground />

      {/* Main scrollable content */}
      <main className="scroll-content">

        {/* ── SECTION 1: Hero Portal ── */}
        <section ref={heroRef} className="section hero-section">
          <div className="hero-vignette" />

          <motion.div
            className="hero-lottie"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            <Lottie
              animationData={null}
              path="/animation.json"
              loop
              autoplay
              style={{ width: 260, height: 260 }}
            />
          </motion.div>

          <motion.div
            className="hero-text-group"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
          >
            <p className="hero-kicker">✦ 欢迎来到 ✦</p>
            <h1 className="hero-title">我们的秘密花园</h1>
            <p className="hero-sub">这里只属于我们</p>
          </motion.div>

          <div className="hero-decor">
            <span className="hero-star star-1">🌸</span>
            <span className="hero-star star-2">💫</span>
            <span className="hero-star star-3">🫧</span>
          </div>

          <ScrollHint />
        </section>

        {/* ── SECTION 2: Floating Memory Cloud ── */}
        <section ref={cloudRef} className="section memory-cloud">
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            我们的回忆
          </motion.h2>

          <div className="photos-scatter">
            {photos.map((photo, i) => (
              <FloatingPhoto
                key={photo.id}
                photo={photo}
                index={i}
                onClick={setSelectedPhoto}
              />
            ))}
          </div>

          {/* Decorative floating emojis between photos */}
          <div className="cloud-decor">
            <span className="cloud-emoji em-1">💕</span>
            <span className="cloud-emoji em-2">⭐</span>
            <span className="cloud-emoji em-3">🎀</span>
            <span className="cloud-emoji em-4">🦋</span>
          </div>
        </section>

        {/* ── SECTION 3: Secret Notes ── */}
        <section ref={notesRef} className="section notes-section">
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            悄悄话
          </motion.h2>

          <div className="notes-scatter">
            {secretNotes.map((note, i) => (
              <SecretNote key={note.id} note={note} index={i} />
            ))}
          </div>
        </section>

        {/* ── SECTION 4: Closing — Me & You ── */}
        <section ref={closingRef} className="section closing-section">
          <motion.p
            className="closing-message"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            你来过，世界变甜了
          </motion.p>

          <MeAndYou />

          <motion.p
            className="closing-sub"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            ♡ 永远的秘密花园 ♡
          </motion.p>

          <div className="closing-sparkles">
            {['🌸','✨','💛','🫧','🎀','💫','🧸','💕'].map((e, i) => (
              <span key={i} className="closing-particle" style={{ animationDelay: `${i * 0.4}s` }}>
                {e}
              </span>
            ))}
          </div>
        </section>

      </main>

      {/* Photo Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <PhotoModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

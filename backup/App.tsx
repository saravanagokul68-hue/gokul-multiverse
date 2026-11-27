import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowUpRight, ArrowUpRightFromSquare, Layers3, Menu, MoveUpRight, Send, Sparkles as SparklesIcon, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const PortalCanvas = lazy(() => import('./PortalCanvas'))

const skills = [
  { number: '01', name: 'FRONTEND', detail: 'React · TypeScript · Next.js', tone: 'blue' },
  { number: '02', name: 'CREATIVE CODE', detail: 'Three.js · WebGL · Motion', tone: 'violet' },
  { number: '03', name: 'DESIGN SYSTEMS', detail: 'UI/UX · Figma · Accessibility', tone: 'cyan' },
  { number: '04', name: 'BACKEND', detail: 'Node.js · APIs · Databases', tone: 'pink' },
]

const projects = [
  {
    number: '01',
    category: 'IMMERSIVE COMMERCE · 2025',
    title: 'NOVA / OBJECTS',
    description: 'A new dimension of digital retail. An editorial storefront with tactile interactions and a world built around the object.',
    theme: 'nova',
    tags: ['E-COMMERCE', 'THREE.JS', 'INTERACTION'],
    href: 'mailto:hello@gokul.dev?subject=Nova%20Objects%20project',
  },
  {
    number: '02',
    category: 'DIGITAL EXPERIENCE · 2025',
    title: 'AFTER / HOURS',
    description: 'A late-night listening room for independent sound. Spatial storytelling, living artwork, and a little beautiful noise.',
    theme: 'afterhours',
    tags: ['CREATIVE DEV', 'WEBGL', 'ART DIRECTION'],
    href: 'mailto:hello@gokul.dev?subject=After%20Hours%20project',
  },
  {
    number: '03',
    category: 'BRAND PLATFORM · 2024',
    title: 'ORBITAL / STUDIO',
    description: 'A portfolio for people who think beyond the frame. Minimal by design, expansive by nature.',
    theme: 'orbital',
    tags: ['WEB DESIGN', 'GSAP', 'DEVELOPMENT'],
    href: 'mailto:hello@gokul.dev?subject=Orbital%20Studio%20project',
  },
]

function updateTilt(element: HTMLElement, clientX: number, clientY: number) {
  const bounds = element.getBoundingClientRect()
  const x = ((clientX - bounds.left) / bounds.width - 0.5) * 2
  const y = ((clientY - bounds.top) / bounds.height - 0.5) * 2

  element.style.setProperty('--tilt-x', `${-y * 3}deg`)
  element.style.setProperty('--tilt-y', `${x * 3}deg`)
}

function resetTilt(element: HTMLElement) {
  element.style.removeProperty('--tilt-x')
  element.style.removeProperty('--tilt-y')
}

function PortalFallback() {
  return (
    <div className="hero-universe">
      <div className="hero-orbit hero-orbit--outer" />
      <div className="hero-orbit hero-orbit--inner" />
      <div className="hero-portal"><span /></div>
      <div className="hero-moon" />
    </div>
  )
}

function ProjectArtwork({ theme }: { theme: string }) {
  return (
    <div className={`project-art project-art--${theme}`} aria-hidden="true">
      <div className="art-grain" />
      <div className="art-orbit art-orbit--one" />
      <div className="art-orbit art-orbit--two" />
      <div className={`artifact art-object--${theme}`} />
    </div>
  )
}

export default function App() {
  const portfolio = useRef<HTMLElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [menuOpen, setMenuOpen] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 180)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(motionPreference.matches)
    updatePreference()
    motionPreference.addEventListener('change', updatePreference)
    return () => motionPreference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    const root = portfolio.current
    if (!root || reducedMotion) return

    const context = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        opacity: 0,
        y: 28,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.15,
      })

      gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
        gsap.fromTo(element, {
          autoAlpha: 0,
          y: 38,
          scale: 0.985,
          transformPerspective: 900,
        }, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            once: true,
          },
        })
      })
    }, root)

    return () => context.revert()
  }, [reducedMotion])

  const closeMenu = () => setMenuOpen(false)

  return (
    <main className="portfolio" ref={portfolio}>
      <section
        className="hero"
        id="home"
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect()
          pointer.current.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
          pointer.current.y = 1 - ((event.clientY - bounds.top) / bounds.height) * 2
        }}
        onPointerLeave={() => {
          pointer.current.x = 0
          pointer.current.y = 0
        }}
      >
        <div className="scene" aria-hidden="true">
          {sceneReady && !reducedMotion ? (
            <Suspense fallback={<PortalFallback />}>
              <PortalCanvas pointer={pointer} animate />
            </Suspense>
          ) : <PortalFallback />}
        </div>
        <div className="hero-shade" />

        <nav className="navbar" aria-label="Main navigation">
          <a className="logo" href="#home" aria-label="Gokul, home">G<span>.</span></a>
          <div className={`nav-links${menuOpen ? ' nav-links--open' : ''}`}>
            <a href="#about" onClick={closeMenu}>ABOUT <span>01</span></a>
            <a href="#work" onClick={closeMenu}>WORK <span>02</span></a>
            <a href="#services" onClick={closeMenu}>SERVICES <span>03</span></a>
            <a href="#contact" onClick={closeMenu}>CONTACT <span>04</span></a>
          </div>
          <a className="availability" href="#contact"><span className="status-dot" /> AVAILABLE FOR SELECT PROJECTS <ArrowUpRight size={13} /></a>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </nav>

        <div className="hero-copy">
          <p className="eyebrow"><span /> INDEPENDENT DEVELOPER <span className="eyebrow-divider">/</span> INDIA, 2026</p>
          <h1>GOKUL<span className="hero-dash">—</span><br /><span className="outline-text">BEYOND</span><br />THE VEIL<span className="hero-period">.</span></h1>
          <div className="hero-bottom">
            <p className="hero-description">I shape code into worlds<br />you can feel.</p>
            <a className="explore-button" href="#about">ENTER THE MULTIVERSE <ArrowDown size={16} /></a>
          </div>
        </div>

        <div className="hero-coordinate">LAT 12°58′ N <span>—</span> LONG 77°35′ E</div>
        <div className="hero-index"><span>01</span> / 05</div>
        <a className="scroll-cue" href="#about"><span className="scroll-line" /> SCROLL TO EXPLORE <ArrowDown size={13} /></a>
        <div className="hero-side-label">A CREATIVE DEVELOPER UNIVERSE</div>
      </section>

      <section className="about section-shell" id="about">
        <div className="section-topline reveal"><span>01 / THE PERSON BEHIND THE MASK</span><span>ABOUT — 2026</span></div>
        <div className="about-grid">
          <div className="about-visual reveal">
            <div className="about-visual-glow" />
            <div className="about-orbit about-orbit--a" />
            <div className="about-orbit about-orbit--b" />
            <div className="about-mark"><span>G</span></div>
            <div className="visual-caption"><span className="status-dot" /> FIG. 01 — THE MAKER</div>
            <span className="about-coordinates">12.9716° N<br />77.5946° E</span>
          </div>
          <div className="about-copy reveal">
            <p className="section-kicker"><span className="kicker-line" /> A LITTLE ABOUT ME</p>
            <h2>Curiosity<br />is my <span>superpower.</span></h2>
            <p className="body-copy">I’m Gokul — a creative developer exploring the space between thoughtful design and technology. I build digital experiences with a sense of wonder, a little bit of code, and a lot of care.</p>
            <p className="body-copy body-copy--muted">From the first sketch to the final pixel, I love making the complex feel effortless and the ordinary feel like somewhere new.</p>
            <div className="about-facts">
              <div><span className="fact-value">03<span>+</span></span><span className="fact-label">YEARS CREATING</span></div>
              <div><span className="fact-value">12<span>+</span></span><span className="fact-label">WORLDS BUILT</span></div>
              <div><span className="fact-value">∞</span><span className="fact-label">IDEAS IN ORBIT</span></div>
            </div>
            <a className="text-link" href="#contact">LET’S MAKE SOMETHING <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </section>

      <section className="skills section-shell" id="skills">
        <div className="section-topline reveal"><span>02 / TOOLS OF THE TRADE</span><span>CAPABILITIES — 001–004</span></div>
        <div className="skills-heading reveal">
          <div><p className="section-kicker"><span className="kicker-line" /> BUILT FOR THE UNKNOWN</p><h2>Skills in<br /><span>another dimension.</span></h2></div>
          <p className="skills-intro">The right tool is the one that gets out of the way. These are a few of my favourite ways to bring ideas to life.</p>
        </div>
        <div className="skills-grid">
          {skills.map((skill) => (
            <article
              className={`skill-card skill-card--${skill.tone} reveal`}
              key={skill.number}
              onPointerMove={(event) => updateTilt(event.currentTarget, event.clientX, event.clientY)}
              onPointerLeave={(event) => resetTilt(event.currentTarget)}
            >
              <div className="skill-card-top"><span>{skill.number} / 04</span><Layers3 size={17} strokeWidth={1.4} /></div>
              <div className="skill-orb"><span /></div>
              <h3>{skill.name}</h3>
              <p>{skill.detail}</p>
              <span className="skill-arrow"><ArrowDownRight size={17} /></span>
            </article>
          ))}
        </div>
        <div className="skills-footnote reveal"><SparklesIcon size={15} /> ALWAYS LEARNING. ALWAYS EXPERIMENTING.</div>
      </section>

      <section className="work section-shell" id="work">
        <div className="section-topline reveal"><span>03 / SELECTED TRANSMISSIONS</span><span>2024 — 2026</span></div>
        <div className="work-heading reveal">
          <div><p className="section-kicker"><span className="kicker-line" /> A FEW WORLDS I’VE BUILT</p><h2>Made to<br /><span>make you feel.</span></h2></div>
          <p className="skills-intro">A small selection of experiments, collaborations, and digital places made with intention.</p>
        </div>
        <div className="projects-list">
          {projects.map((project) => (
            <article
              className="project-card reveal"
              key={project.number}
              onPointerMove={(event) => updateTilt(event.currentTarget, event.clientX, event.clientY)}
              onPointerLeave={(event) => resetTilt(event.currentTarget)}
            >
              <a className="project-art-link" href={project.href} aria-label={`Ask about ${project.title}`}>
                <ProjectArtwork theme={project.theme} />
                <span className="project-view">EXPLORE PROJECT <ArrowUpRightFromSquare size={13} /></span>
                <span className="project-number">{project.number} / 03</span>
              </a>
              <div className="project-info">
                <p className="project-category">{project.category}</p>
                <a className="project-title" href={project.href}>{project.title}<MoveUpRight size={18} /></a>
                <p className="project-description">{project.description}</p>
                <div className="project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="services section-shell" id="services">
        <div className="section-topline reveal"><span>04 / HOW I CAN HELP</span><span>OPEN FOR COLLABORATION</span></div>
        <div className="services-grid">
          <div className="services-intro reveal">
            <p className="section-kicker"><span className="kicker-line" /> THE RIGHT KIND OF DIFFERENT</p>
            <h2>Let’s build<br /><span>what’s next.</span></h2>
            <p className="body-copy">Big idea, blank canvas, or a digital experience that needs a little more soul — I’d love to hear what you’re imagining.</p>
            <a className="text-link" href="#contact">TELL ME ABOUT IT <ArrowUpRight size={15} /></a>
          </div>
          <div className="service-list reveal">
            <article><span>01</span><div><h3>Creative development</h3><p>Interactive websites that surprise and delight.</p></div><ArrowUpRight size={16} /></article>
            <article><span>02</span><div><h3>3D & immersive web</h3><p>Spatial experiences made for the browser.</p></div><ArrowUpRight size={16} /></article>
            <article><span>03</span><div><h3>Web design & build</h3><p>From a first wireframe to a finished world.</p></div><ArrowUpRight size={16} /></article>
            <article><span>04</span><div><h3>Motion & interaction</h3><p>Small details. Big feelings. Smooth by nature.</p></div><ArrowUpRight size={16} /></article>
          </div>
        </div>
      </section>

      <section className="contact section-shell" id="contact">
        <div className="contact-stars" aria-hidden="true" />
        <div className="section-topline reveal"><span>05 / YOUR TURN</span><span>TRANSMISSION OPEN</span></div>
        <div className="contact-content reveal">
          <p className="section-kicker"><span className="kicker-line" /> HAVE A GOOD ONE IN MIND?</p>
          <h2>The next world<br />starts <span>with hello.</span></h2>
          <p className="contact-copy">My inbox is open for thoughtful projects, ambitious ideas, and exceptionally good memes.</p>
          <div className="contact-actions">
            <a className="contact-button" href="mailto:hello@gokul.dev?subject=Let%27s%20build%20something"><Send size={15} /> SAY HELLO <ArrowUpRight size={15} /></a>
            <a className="whatsapp-link" href="https://wa.me/?text=Hi%20Gokul%2C%20let%27s%20talk%20about%20a%20project." target="_blank" rel="noreferrer">OR FIND ME ON WHATSAPP <ArrowUpRight size={14} /></a>
          </div>
        </div>
        <footer className="footer">
          <a className="logo footer-logo" href="#home">G<span>.</span></a>
          <p>DESIGNED IN THE MULTIVERSE · MADE WITH CURIOSITY</p>
          <a className="back-top" href="#home">BACK TO TOP <ArrowUpRight size={14} /></a>
          <span className="copyright">© 2026 GOKUL</span>
        </footer>
      </section>
    </main>
  )
}

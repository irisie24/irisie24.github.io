import { CircuitBackground } from './components/CircuitBackground';
import { Contact } from './components/Contact';
import { Education } from './components/Education';
import { Experience } from './components/Experience';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Projects } from './components/Projects';
import { SignalProbeCursor } from './components/SignalProbeCursor';
import { Skills } from './components/Skills';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { isDark, toggleTheme } = useTheme();
  const { scrollToSection } = useSmoothScroll();

  return (
    <div className="relative min-h-screen bg-cream text-ink transition-colors duration-300 dark:bg-dark-canvas dark:text-cream">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest-deep focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to content
      </a>

      {/* Full-site fixed PCB circuitry + background hover waveform */}
      <CircuitBackground isDark={isDark} />

      <SignalProbeCursor />

      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onNavigate={scrollToSection}
      />

      <main id="main-content" className="relative z-10">
        <Hero onNavigate={scrollToSection} />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}

export default App;

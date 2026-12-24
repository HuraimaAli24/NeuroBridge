
import { Link } from 'react-router-dom'
import {
  Brain,
  ArrowRight,
  Timer,
  Palette,
  CalendarDays,
  MessagesSquare,
  BookOpen,
  NotebookPen,
  Flower2,
  CheckCircle2,
  Circle,
  ClipboardList,
  LayoutDashboard,
  Sparkles,
  ShieldCheck,
  Heart,
  SlidersHorizontal
} from 'lucide-react'

import Navbar from '../components/Navbar'
import '../styles/LandingPage.css'

const features = [
  {
    icon: Timer,
    title: 'Focus & Organization',
    description:
      'Find your focus with customizable timers, manageable tasks, brain dumps and distraction-free workspaces.'
  },
  {
    icon: Palette,
    title: 'Sensory Support',
    description:
      'Customize colors, contrast, text size and visual stimulation to create a comfortable environment.'
  },
  {
    icon: CalendarDays,
    title: 'Routine Assistant',
    description:
      'Build flexible daily routines, organize activities and receive gentle reminders at your own pace.'
  },
  {
    icon: MessagesSquare,
    title: 'Communication Assistant',
    description:
      'Express your needs, communicate your feelings and request clarification using personalized communication cards.'
  },
  {
    icon: BookOpen,
    title: 'Reading & Learning',
    description:
      'Make reading more accessible with text-to-speech, manageable text sections and adjustable typography.'
  },
  {
    icon: NotebookPen,
    title: 'Personal Journal',
    description:
      'Reflect on your experiences, understand your preferences and record your thoughts in a private space.'
  },
  {
    icon: Flower2,
    title: 'Relax & Enjoy',
    description:
      'Explore calming sounds, creative activities, puzzles and enjoyable breaks based on your interests.'
  }
]

const steps = [
  {
    icon: MessagesSquare,
    title: 'Tell us about yourself',
    description:
      'Answer a few optional questions about your goals, interests, daily challenges and preferences.'
  },
  {
    icon: ClipboardList,
    title: 'Discover your personalized plan',
    description:
      'Receive suggested routines, focus strategies and activities that match your individual needs.'
  },
  {
    icon: LayoutDashboard,
    title: 'Make your space your own',
    description:
      'Customize your dashboard, adjust your planner and explore tools at a pace that feels right for you.'
  }
]

function LandingPage() {
  return (
    <>
      <Navbar />

      <main className="landing-page">

        {/* HERO SECTION */}

        <section id="home" className="hero-section">
          <div className="landing-container hero-grid">

            <div className="hero-content">

              <div className="hero-eyebrow">
                <Sparkles size={17} aria-hidden="true" />
                Designed for different minds
              </div>

              <h1>
                A space that works
                <span> the way you do.</span>
              </h1>

              <p className="hero-description">
                Find your focus, build meaningful routines
                and discover personalized tools that adapt
                to your mind, interests and everyday needs.
              </p>

              <div className="hero-buttons">

                <Link to="/register" className="landing-primary-btn">
                  Create my space
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>

                <a href="#how-it-works" className="landing-secondary-btn">
                  See how it works
                </a>

              </div>

              <div className="hero-values">
                <span>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Personalized
                </span>

                <span>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Accessible
                </span>

                <span>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  At your pace
                </span>
              </div>

            </div>

            {/* APPLICATION PREVIEW */}

            <div className="hero-visual">

              <div className="preview-window">

                <div className="preview-header">
                  <div className="preview-brand">
                    <Brain size={23} aria-hidden="true" />
                    My Space
                  </div>

                  <SlidersHorizontal size={20} aria-hidden="true" />
                </div>

                <div className="preview-body">

                  <p className="preview-label">
                    YOUR PERSONALIZED SPACE
                  </p>

                  <h2>Find your own rhythm.</h2>

                  <p className="preview-subtitle">
                    Small steps are still progress.
                  </p>

                  <div className="preview-planner">

                    <div className="preview-card-heading">
                      <CalendarDays size={20} aria-hidden="true" />
                      <h3>Today's planner</h3>
                    </div>

                    <div className="preview-task">
                      <CheckCircle2 size={19} aria-hidden="true" />
                      <span>Plan your day</span>
                      <small>5 min</small>
                    </div>

                    <div className="preview-task">
                      <Circle size={19} aria-hidden="true" />
                      <span>Complete a focus session</span>
                      <small>25 min</small>
                    </div>

                    <div className="preview-task">
                      <Circle size={19} aria-hidden="true" />
                      <span>Take a creative break</span>
                      <small>10 min</small>
                    </div>

                  </div>

                  <div className="preview-bottom">

                    <div className="preview-focus">
                      <Timer size={23} aria-hidden="true" />
                      <strong>25:00</strong>
                      <span>Focus session</span>
                    </div>

                    <div className="preview-activity">
                      <Flower2 size={25} aria-hidden="true" />
                      <strong>Little Garden</strong>
                      <span>A suggested activity</span>
                    </div>

                  </div>

                </div>

              </div>

              <p className="preview-caption">
                A preview of your future personalized workspace
              </p>

            </div>

          </div>
        </section>

        {/* FEATURES SECTION */}

        <section id="features" className="features-section">
          <div className="landing-container">

            <div className="section-heading">

              <span className="section-label">
                YOUR EVERYDAY SUPPORT
              </span>

              <h2>Different minds. Different needs.</h2>

              <p>
                Explore a collection of tools designed to support
                focus, independence, accessibility and everyday comfort.
              </p>

            </div>

            <div className="features-grid">

              {features.map((feature) => {
                const Icon = feature.icon

                return (
                  <article className="feature-card" key={feature.title}>

                    <div className="feature-icon">
                      <Icon size={28} aria-hidden="true" />
                    </div>

                    <h3>{feature.title}</h3>

                    <p>{feature.description}</p>

                  </article>
                )
              })}

              <article className="feature-card personalized-card">

                <div className="feature-icon">
                  <Sparkles size={28} aria-hidden="true" />
                </div>

                <h3>Made for you</h3>

                <p>
                  Discover suggested tools and activities
                  based on your unique interests and goals.
                </p>

                <Link to="/register" className="feature-link">
                  Create your space
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>

              </article>

            </div>

          </div>
        </section>

        {/* HOW IT WORKS */}

        <section id="how-it-works" className="how-section">
          <div className="landing-container">

            <div className="section-heading">

              <span className="section-label">
                PERSONALIZED FROM THE START
              </span>

              <h2>Your journey starts with you.</h2>

              <p>
                No two minds work exactly alike.
                Your digital workspace should reflect that.
              </p>

            </div>

            <div className="steps-grid">

              {steps.map((step, index) => {
                const Icon = step.icon

                return (
                  <article className="step-card" key={step.title}>

                    <div className="step-icon">
                      <Icon size={30} aria-hidden="true" />
                    </div>

                    <span className="step-number">
                      STEP 0{index + 1}
                    </span>

                    <h3>{step.title}</h3>

                    <p>{step.description}</p>

                  </article>
                )
              })}

            </div>

            <div className="section-action">
              <Link to="/register" className="landing-primary-btn">
                Begin my journey
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>

          </div>
        </section>

        {/* ABOUT SECTION */}

        <section id="about" className="about-section">
          <div className="landing-container about-grid">

            <div className="about-content">

              <span className="section-label">
                WHY NEUROBRIDGE?
              </span>

              <h2>
                Built around people,
                not expectations.
              </h2>

              <p>
                NeuroBridge is an inclusive digital support
                platform for neurodivergent individuals and
                anyone who experiences difficulties with
                focus, organization, communication or
                sensory distractions.
              </p>

              <p>
                Whether you are studying, working or managing
                everyday life, NeuroBridge gives you the freedom
                to discover what works best for you.
              </p>

            </div>

            <div className="about-values">

              <div className="value-card">
                <Heart size={27} aria-hidden="true" />

                <div>
                  <h3>Support without judgment</h3>
                  <p>No diagnosis required. No pressure to be perfect.</p>
                </div>
              </div>

              <div className="value-card">
                <SlidersHorizontal size={27} aria-hidden="true" />

                <div>
                  <h3>You are in control</h3>
                  <p>Choose your tools, preferences and personal pace.</p>
                </div>
              </div>

              <div className="value-card">
                <ShieldCheck size={27} aria-hidden="true" />

                <div>
                  <h3>Privacy by design</h3>
                  <p>Your personal information deserves protection.</p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* CALL TO ACTION */}

        <section className="cta-section">
          <div className="landing-container">

            <h2>Ready to find your own rhythm?</h2>

            <p>
              Your space. Your pace. Your choices.
            </p>

            <Link to="/register" className="cta-button">
              Create my space
              <ArrowRight size={19} aria-hidden="true" />
            </Link>

          </div>
        </section>

      </main>

      {/* FOOTER */}

      <footer className="landing-footer">
        <div className="landing-container">

          <div className="footer-top">

            <div>
              <Link to="/" className="footer-brand">
                <Brain size={30} aria-hidden="true" />
                NeuroBridge
              </Link>

              <p>A space that works the way you do.</p>
            </div>

            <nav className="footer-links" aria-label="Footer navigation">
              <a href="#home">Home</a>
              <a href="#features">Explore Tools</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#about">About</a>
            </nav>

          </div>

          <div className="footer-bottom">

            <p>
              © {new Date().getFullYear()} NeuroBridge.
            </p>

            <p>
              Designed for everyday support, not medical diagnosis
              or treatment.
            </p>

          </div>

        </div>
      </footer>

    </>
  )
}

export default LandingPage

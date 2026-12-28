import React from "react";
import { Link } from "react-router-dom";

import {
  GraduationCap,
  BookOpen,
  Users,
  ClipboardList,
  ArrowUpRight,
  ShieldCheck,
  Bell,
  CalendarDays,
  Award,
  CreditCard,
  CheckCircle2,
  Sparkles,
  Globe,
  ArrowRight,
  Layers3,
  ChevronRight,
  Code2
} from "lucide-react";

import "./Home.css";

const services = [
  {
    number: "01",
    icon: GraduationCap,
    title: "Student Management",
    description:
      "Organized student profiles, academic records and personal information in one secure platform."
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Course Registration",
    description:
      "Explore available courses and manage your academic registration with ease."
  },
  {
    number: "03",
    icon: Award,
    title: "Academic Results",
    description:
      "Access released grades and follow your academic progress through your portal."
  },
  {
    number: "04",
    icon: CreditCard,
    title: "Payment Management",
    description:
      "Submit payment information and follow the status of your university payments."
  },
  {
    number: "05",
    icon: CalendarDays,
    title: "Academic Schedule",
    description:
      "Stay organized with academic schedules and important university activities."
  },
  {
    number: "06",
    icon: Bell,
    title: "Notifications",
    description:
      "Stay informed with important announcements and academic notifications."
  },
  {
    number: "07",
    icon: Users,
    title: "Teacher Management",
    description:
      "Manage teaching assignments, courses and student academic activities."
  },
  {
    number: "08",
    icon: ClipboardList,
    title: "Registration Tracking",
    description:
      "Follow registration requests and access organized academic information."
  }
];

function Home() {
  return (
    <main className="home-page">

      {/* NAVIGATION */}
      <header className="home-navbar">
        <div className="navbar-container">

          <Link to="/" className="brand-logo">
            <div className="brand-icon">
              <GraduationCap size={27} />
            </div>

            <div className="brand-text">
              <strong>DMU<span>.</span></strong>
              <small>UNIVERSITY PORTAL</small>
            </div>
          </Link>

          <nav className="home-nav-links">
            <a href="#home" className="active">Home</a>
            <a href="#services">Services</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>

          <Link to="/login" className="navbar-login">
            Login to Portal
            <ArrowUpRight size={17} />
          </Link>

        </div>
      </header>

      {/* HERO */}
      <section className="home-hero" id="home">

        <div className="hero-grid-pattern"></div>
        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="hero-container">

          <div className="hero-content">

            <div className="hero-label">
              <span className="hero-label-dot"></span>
              DEBRE MARKOS UNIVERSITY
              <Sparkles size={15} />
            </div>

            <h1>
              Empowering
              <span className="hero-gradient">Education</span>
              Through
              <span className="hero-gradient">Technology.</span>
            </h1>

            <p className="hero-description">
              Welcome to the DMU Student Registration System.
              A smarter digital platform connecting students,
              teachers and university administration through
              seamless academic services.
            </p>

            <div className="hero-actions">

              <Link to="/login" className="hero-primary-btn">
                Enter University Portal
                <ArrowRight size={19} />
              </Link>

              <a href="#services" className="hero-secondary-btn">
                Discover Services
                <ChevronRight size={18} />
              </a>

            </div>

            <div className="hero-security">
              <ShieldCheck size={19} />
              <span>Secure Access</span>
              <span className="security-divider"></span>
              <span>Digital Academic Services</span>
            </div>

          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="hero-dashboard-area">

            <div className="dashboard-decoration dashboard-decoration-one"></div>
            <div className="dashboard-decoration dashboard-decoration-two"></div>

            {/* DEVELOPER PROFILE */}
            <div className="hero-profile-card">
              <div className="hero-profile-image">
                <img
                  src="/images/4.jpg"
                  alt="Adane Maru developer profile"
                />
              </div>

              <div className="hero-profile-info">
                <span>DESIGNED & DEVELOPED BY</span>
                <h3>Adane Maru</h3>
                <p>Computer Science Student</p>
              </div>
            </div>

            <div className="dashboard-preview">

              <div className="dashboard-topbar">
                <div className="dashboard-brand">
                  <div className="dashboard-brand-icon">
                    <GraduationCap size={20} />
                  </div>

                  <div>
                    <strong>DMU Portal</strong>
                    <span>University Management</span>
                  </div>
                </div>

                <div className="dashboard-status">
                  <span></span>
                  LIVE
                </div>
              </div>

              <div className="dashboard-welcome">
                <span>WELCOME TO DMU PORTAL</span>
                <h3>Academic Management</h3>
                <p>A smarter digital university experience.</p>
              </div>

              <div className="dashboard-stats">

                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon blue">
                    <GraduationCap size={19} />
                  </div>
                  <span>STUDENT SERVICES</span>
                  <strong>01</strong>
                  <small>Academic portal</small>
                </div>

                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-icon purple">
                    <BookOpen size={19} />
                  </div>
                  <span>COURSE SERVICES</span>
                  <strong>02</strong>
                  <small>Course management</small>
                </div>

              </div>

              <div className="dashboard-activity">

                <div className="activity-heading">
                  <strong>Platform Features</strong>
                  <span>Explore</span>
                </div>

                <div className="activity-row">
                  <div className="activity-icon">
                    <ClipboardList size={17} />
                  </div>
                  <span>Student Registration</span>
                  <CheckCircle2 size={17} />
                </div>

                <div className="activity-row">
                  <div className="activity-icon">
                    <Award size={17} />
                  </div>
                  <span>Academic Results</span>
                  <CheckCircle2 size={17} />
                </div>

                <div className="activity-row">
                  <div className="activity-icon">
                    <Bell size={17} />
                  </div>
                  <span>University Notifications</span>
                  <CheckCircle2 size={17} />
                </div>

              </div>

              <div className="dashboard-bottom">
                <ShieldCheck size={16} />
                DIGITAL UNIVERSITY EXPERIENCE
              </div>

            </div>

            {/* DIGITAL CAMPUS CARD */}
            <div className="floating-info floating-info-bottom">
              <div className="floating-info-icon purple-bg">
                <Globe size={20} />
              </div>
              <div>
                <strong>Digital Campus</strong>
                <span>Connected services</span>
              </div>
            </div>

          </div>

        </div>

        <div className="hero-bottom">
          <span>BUILT FOR A SMARTER ACADEMIC FUTURE</span>
          <div></div>
          <span>DEBRE MARKOS UNIVERSITY</span>
        </div>

      </section>

      {/* PLATFORM HIGHLIGHTS */}
      <section className="platform-highlights">
        <div className="highlights-container">

          <div className="highlight-item">
            <div className="highlight-icon">
              <GraduationCap size={25} />
            </div>
            <div>
              <strong>Student Portal</strong>
              <span>Academic services</span>
            </div>
          </div>

          <div className="highlight-item">
            <div className="highlight-icon">
              <Users size={25} />
            </div>
            <div>
              <strong>Teacher Portal</strong>
              <span>Teaching management</span>
            </div>
          </div>

          <div className="highlight-campus-image">
            <img
              src="/images/dmu-campus.jpg"
              alt="Debre Markos University Campus"
              loading="lazy"
            />
          </div>

          <div className="highlight-item">
            <div className="highlight-icon">
              <Layers3 size={25} />
            </div>
            <div>
              <strong>Administration</strong>
              <span>Centralized management</span>
            </div>
          </div>

        </div>
      </section>

      {/* SERVICES */}
      <section className="services-section" id="services">

        <div className="section-heading">
          <div className="section-eyebrow">
            <span></span>
            WHAT WE OFFER
          </div>

          <h2>
            Everything for Your
            <span> Academic Journey.</span>
          </h2>

          <p>
            One integrated platform. Multiple academic services.
            Everything designed to make university management easier.
          </p>
        </div>

        <div className="services-grid">

          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article className="service-card" key={service.number}>

                <div className="service-card-top">
                  <div className="service-icon">
                    <Icon size={25} />
                  </div>

                  <span>{service.number}</span>
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>

                <Link to="/login" className="service-link">
                  Access Service
                  <ArrowUpRight size={17} />
                </Link>

              </article>
            );
          })}

        </div>

      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">

        <div className="about-container">

          <div className="about-visual">

            <div className="about-visual-background"></div>

            <div className="about-university-card">

              <div className="about-university-icon">
                <GraduationCap size={55} />
              </div>

              <span>DEBRE MARKOS UNIVERSITY</span>

              <h3>Knowledge.<br />Innovation.<br />Excellence.</h3>

              <div className="about-university-line"></div>

              <p>
                Building a smarter academic experience
                through digital transformation.
              </p>

              <div className="about-university-footer">
                <Globe size={17} />
                DIGITAL UNIVERSITY PLATFORM
              </div>

            </div>

            <div className="about-floating-card">
              <Sparkles size={19} />
              <span>Smart Academic Management</span>
            </div>

          </div>

          <div className="about-content">

            <div className="section-eyebrow">
              <span></span>
              ABOUT THE PLATFORM
            </div>

            <h2>
              Transforming the Way
              <span> University Services Work.</span>
            </h2>

            <p className="about-description">
              The DMU Student Registration System is a digital
              academic management platform designed to simplify
              university processes, improve accessibility and
              connect students, teachers and administrators.
            </p>

            <div className="about-features">

              <div className="about-feature">
                <CheckCircle2 size={20} />
                <div>
                  <strong>Centralized Management</strong>
                  <span>Organized university academic information.</span>
                </div>
              </div>

              <div className="about-feature">
                <CheckCircle2 size={20} />
                <div>
                  <strong>Secure Authentication</strong>
                  <span>Role-based access for different users.</span>
                </div>
              </div>

              <div className="about-feature">
                <CheckCircle2 size={20} />
                <div>
                  <strong>Academic Management</strong>
                  <span>Courses, registration, schedules and grades.</span>
                </div>
              </div>

              <div className="about-feature">
                <CheckCircle2 size={20} />
                <div>
                  <strong>Connected Services</strong>
                  <span>Payments and university notifications.</span>
                </div>
              </div>

            </div>

            <Link to="/login" className="about-button">
              Explore the Portal
              <ArrowRight size={18} />
            </Link>

          </div>

        </div>

      </section>

      {/* CALL TO ACTION */}
      <section className="home-cta" id="contact">

        <div className="cta-glow"></div>

        <div className="cta-content">

          <div className="cta-icon">
            <GraduationCap size={35} />
          </div>

          <span>YOUR UNIVERSITY. YOUR DIGITAL CAMPUS.</span>

          <h2>
            Your Academic Future
            <br />
            <strong>Starts Here.</strong>
          </h2>

          <p>
            Experience a smarter way to access university
            academic services with the DMU Portal.
          </p>

          <Link to="/login" className="cta-button">
            Get Started Now
            <ArrowUpRight size={19} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="home-footer">

        <div className="footer-main">

          <div className="footer-brand">

            <Link to="/" className="brand-logo footer-logo">
              <div className="brand-icon">
                <GraduationCap size={27} />
              </div>

              <div className="brand-text">
                <strong>DMU<span>.</span></strong>
                <small>UNIVERSITY PORTAL</small>
              </div>
            </Link>

            <p>
              Connecting education and technology through
              a modern digital university experience.
            </p>

          </div>

          <div className="footer-column">
            <h4>QUICK LINKS</h4>
            <a href="#home">Home</a>
            <a href="#services">Our Services</a>
            <a href="#about">About Platform</a>
            <Link to="/login">Student Portal</Link>
          </div>

          <div className="footer-column">
            <h4>ACADEMIC SERVICES</h4>
            <a href="#services">Student Management</a>
            <a href="#services">Course Registration</a>
            <a href="#services">Academic Results</a>
            <a href="#services">Notifications</a>
          </div>

          {/* DEVELOPER PROFILE */}
          <div className="footer-developer">

            <div className="developer-top">
              <Code2 size={17} />
              <span>PROJECT DEVELOPER</span>
            </div>

            <h3>Adane <span>Maru.</span></h3>

            <p>
              Computer Science Student<br />
              Full-Stack Web Developer
            </p>

            <div className="developer-divider"></div>

            <div className="developer-credit">
              DESIGNED & DEVELOPED WITH PASSION
            </div>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} Debre Markos University.
            All rights reserved.
          </p>

          <div className="footer-bottom-right">
            <span>POWERED BY TECHNOLOGY</span>
            <span className="footer-dot"></span>
            <strong>ADANE MARU</strong>
          </div>

        </div>

      </footer>

    </main>
  );
}

export default Home;
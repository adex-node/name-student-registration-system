
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  GraduationCap,
  BookOpen,
  Users,
  CreditCard,
  Bell,
  ClipboardList,
  ArrowRight,
  Menu,
  X,
  Mail,
  MapPin,
  Phone
} from "lucide-react";

import "./Home.css";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  // University services - correct order
  const services = [
    {
      icon: <GraduationCap />,
      title: "Student Management",
      description:
        "Manage student profiles and academic information."
    },
    {
      icon: <BookOpen />,
      title: "Course Management",
      description:
        "Access courses and available course offerings."
    },
    {
      icon: <ClipboardList />,
      title: "Course Registration",
      description:
        "Register for courses through the student portal."
    },
    {
      icon: <Users />,
      title: "Teacher Management",
      description:
        "Manage teacher profiles and academic information."
    },
    {
      icon: <CreditCard />,
      title: "Payment Management",
      description:
        "Submit and track eligible student payments."
    },
    {
      icon: <Bell />,
      title: "Notifications",
      description:
        "Receive important university announcements."
    }
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="home-page">

      {/* NAVBAR */}
      <header className="home-navbar">

        <Link to="/" className="home-brand" onClick={closeMenu}>
          <div className="brand-logo">
            <GraduationCap size={30} />
          </div>

          <div>
            <h2>DMU</h2>
            <span>Debre Markos University</span>
          </div>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "home-nav active" : "home-nav"}>

          <a href="#home" onClick={closeMenu}>
            Home
          </a>

          <a href="#about" onClick={closeMenu}>
            About
          </a>

          <a href="#services" onClick={closeMenu}>
            Services
          </a>

          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>

          <Link
            to="/login"
            className="nav-login"
            onClick={closeMenu}
          >
            Login <ArrowRight size={17} />
          </Link>

        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="home-hero" id="home">

        <div className="hero-content">

          <span className="hero-label">
            DEBRE MARKOS UNIVERSITY
          </span>

          <h1>
            Welcome to the
            <span> DMU Student Portal</span>
          </h1>

          <p>
            A modern digital platform designed to simplify student
            registration, course management, academic services,
            and university communication.
          </p>

          <div className="hero-buttons">

            <Link to="/login" className="primary-btn">
              Access Student Portal
              <ArrowRight size={19} />
            </Link>

            <a href="#about" className="secondary-btn">
              Learn More
            </a>

          </div>

          <div className="hero-note">
            <GraduationCap size={20} />

            <span>
              Connecting students, teachers and administrators.
            </span>
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-icon-card">
            <GraduationCap size={100} />

            <h2>DMU PORTAL</h2>

            <p>Student Registration System</p>
          </div>

          <div className="floating-card floating-one">
            <BookOpen size={22} />
            <span>Course Registration</span>
          </div>

          <div className="floating-card floating-two">
            <Users size={22} />
            <span>Student Services</span>
          </div>

        </div>

      </section>

      {/* SERVICES SECTION */}
      <section className="home-services" id="services">

        <div className="section-heading">

          <span>OUR PLATFORM</span>

          <h2>University Services</h2>

          <p>
            Everything you need to manage important academic
            activities in one place.
          </p>

        </div>

        <div className="services-grid">

          {services.map((service) => (
            <div className="service-card" key={service.title}>

              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>

              <p>{service.description}</p>

            </div>
          ))}

        </div>

      </section>

      {/* ABOUT SECTION */}
      <section className="home-about" id="about">

        <div className="about-symbol">
          <GraduationCap size={90} />
        </div>

        <div className="about-content">

          <span>ABOUT THE SYSTEM</span>

          <h2>Making University Services Easier</h2>

          <p>
            The DMU Student Registration System provides a centralized
            platform for managing student information, course
            registration, teachers, payments and notifications.
          </p>

          <p>
            The system supports different user roles, including
            administrators, students and teachers, with access
            based on their permissions.
          </p>

          <Link to="/login" className="about-link">
            Get Started <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* CONTACT SECTION */}
      <section className="home-contact" id="contact">

        <div className="section-heading">

          <span>GET IN TOUCH</span>

          <h2>Contact Information</h2>

          <p>
            For university system assistance, contact the
            responsible university office.
          </p>

        </div>

        <div className="contact-grid">

          <div className="contact-item">
            <MapPin />
            <h3>Location</h3>
            <p>Debre Markos, Ethiopia</p>
          </div>

          <div className="contact-item">
            <Mail />
            <h3>Email</h3>
            <p>University administration</p>
          </div>

          <div className="contact-item">
            <Phone />
            <h3>Telephone</h3>
            <p>University contact office</p>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="home-footer">

        <div className="footer-brand">

          <GraduationCap size={30} />

          <div>
            <h3>DMU Student Portal</h3>
            <p>Debre Markos University</p>
          </div>

        </div>

        <p className="footer-copyright">
          © {new Date().getFullYear()} Debre Markos University.
          <br />
          Student Registration System.
        </p>

        {/* DEVELOPER CREDIT */}
        <div className="developer-credit">

          <span>Developed by</span>

          <strong>Adane Maru</strong>

          <small>
            Computer Science Student | Full-Stack Web Developer
          </small>

        </div>

      </footer>

    </div>
  );
}

export default Home;

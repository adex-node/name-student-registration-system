import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  GraduationCap,
  Building2,
  Mail,
  Hash,
  RefreshCw,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  CalendarDays,
  BookOpen,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import "./TeacherDashboard.css";

function TeacherDashboard() {
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTeacherProfile = async () => {
    try {
      setError("");
      setRefreshing(true);

      const response = await api.get("/teacher/me");

      const profile =
        response.data?.teacher ||
        response.data?.profile ||
        response.data?.data?.teacher;

      if (!profile) {
        throw new Error("Teacher profile data was not found.");
      }

      setTeacher(profile);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your profile."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTeacherProfile();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const closeSidebar = () => setSidebarOpen(false);

  const isActive = teacher?.isActive && teacher?.user?.isActive !== false;

  const teacherName =
    teacher?.fullName ||
    teacher?.user?.name ||
    "Teacher";

  const teacherEmail = teacher?.user?.email || "Email not available";

  return (
    <div className="teacher-dashboard">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="teacher-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`teacher-sidebar ${
          sidebarOpen ? "teacher-sidebar-open" : ""
        }`}
      >
        <div className="teacher-brand">
          <div className="teacher-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>DMU</h2>
            <span>Teacher Portal</span>
          </div>

          <button
            className="teacher-close-sidebar"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="teacher-sidebar-label">
          MAIN MENU
        </div>

        <nav className="teacher-navigation">
          <a
            href="#teacher-overview"
            className="teacher-nav-link active"
            onClick={closeSidebar}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </a>

          <a
            href="#teacher-profile"
            className="teacher-nav-link"
            onClick={closeSidebar}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </a>
        </nav>

        <div className="teacher-sidebar-label">
          ACCOUNT
        </div>

        <button
          className="teacher-nav-link teacher-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        <div className="teacher-sidebar-footer">
          <div className="teacher-footer-logo">
            <GraduationCap size={20} />
          </div>

          <div>
            <strong>Debre Markos University</strong>
            <span>Student Registration System</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="teacher-main">
        {/* Topbar */}
        <header className="teacher-topbar">
          <div className="teacher-topbar-left">
            <button
              className="teacher-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="teacher-breadcrumb">
                DMU / Teacher Portal
              </p>
              <h1>Teacher Dashboard</h1>
            </div>
          </div>

          <div className="teacher-topbar-right">
            <button
              className="teacher-refresh-button"
              onClick={fetchTeacherProfile}
              disabled={refreshing}
              title="Refresh profile"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "teacher-spin" : ""}
              />
              <span>Refresh</span>
            </button>

            <div className="teacher-topbar-user">
              <div className="teacher-avatar">
                {teacherName.charAt(0).toUpperCase()}
              </div>

              <div className="teacher-topbar-user-info">
                <strong>{teacherName}</strong>
                <span>Teacher</span>
              </div>
            </div>
          </div>
        </header>

        <div className="teacher-content">
          {/* Welcome section */}
          <section
            className="teacher-welcome"
            id="teacher-overview"
          >
            <div className="teacher-welcome-content">
              <span className="teacher-welcome-tag">
                <GraduationCap size={16} />
                TEACHER PORTAL
              </span>

              <h2>
                Welcome back, {teacherName.split(" ")[0]}!
              </h2>

              <p>
                Welcome to your DMU Teacher Portal.
                View your account information and manage your profile.
              </p>
            </div>

            <div className="teacher-welcome-icon">
              <GraduationCap size={85} strokeWidth={1.2} />
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="teacher-alert teacher-alert-error">
              <AlertCircle size={20} />
              <span>{error}</span>

              <button onClick={fetchTeacherProfile}>
                Try again
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="teacher-loading">
              <div className="teacher-loader" />
              <p>Loading your teacher profile...</p>
            </div>
          ) : teacher ? (
            <>
              {/* Summary cards */}
              <section className="teacher-stat-grid">
                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon blue">
                    <UserRound size={23} />
                  </div>

                  <div>
                    <span>Account Role</span>
                    <h3>Teacher</h3>
                    <small>DMU academic staff</small>
                  </div>
                </div>

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon purple">
                    <Building2 size={23} />
                  </div>

                  <div>
                    <span>Department</span>
                    <h3>{teacher.department || "Not assigned"}</h3>
                    <small>Academic department</small>
                  </div>
                </div>

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon green">
                    <ShieldCheck size={23} />
                  </div>

                  <div>
                    <span>Account Status</span>
                    <h3>{isActive ? "Active" : "Inactive"}</h3>
                    <small>
                      {isActive
                        ? "Account is enabled"
                        : "Contact administrator"}
                    </small>
                  </div>
                </div>
              </section>

              {/* Profile section */}
              <section
                className="teacher-profile-section"
                id="teacher-profile"
              >
                <div className="teacher-section-heading">
                  <div>
                    <span>PERSONAL INFORMATION</span>
                    <h2>My Teacher Profile</h2>
                    <p>View your registered account information.</p>
                  </div>

                  <span
                    className={`teacher-status ${
                      isActive ? "status-active" : "status-inactive"
                    }`}
                  >
                    {isActive ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <AlertCircle size={15} />
                    )}

                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="teacher-profile-card">
                  <div className="teacher-profile-header">
                    <div className="teacher-profile-avatar">
                      {teacherName.charAt(0).toUpperCase()}
                    </div>

                    <div className="teacher-profile-heading">
                      <h3>{teacherName}</h3>
                      <p>{teacherEmail}</p>
                      <span>Academic Staff</span>
                    </div>
                  </div>

                  <div className="teacher-profile-divider" />

                  <div className="teacher-information-grid">
                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <UserRound size={19} />
                      </div>

                      <div>
                        <span>Full Name</span>
                        <strong>{teacher.fullName || teacherName}</strong>
                      </div>
                    </div>

                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <Hash size={19} />
                      </div>

                      <div>
                        <span>Teacher ID</span>
                        <strong>{teacher.teacherId || "Not assigned"}</strong>
                      </div>
                    </div>

                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <Mail size={19} />
                      </div>

                      <div>
                        <span>Email Address</span>
                        <strong>{teacherEmail}</strong>
                      </div>
                    </div>

                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <Building2 size={19} />
                      </div>

                      <div>
                        <span>Department</span>
                        <strong>
                          {teacher.department || "Not assigned"}
                        </strong>
                      </div>
                    </div>

                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <ShieldCheck size={19} />
                      </div>

                      <div>
                        <span>Account Role</span>
                        <strong>Teacher</strong>
                      </div>
                    </div>

                    <div className="teacher-info-item">
                      <div className="teacher-info-icon">
                        <CalendarDays size={19} />
                      </div>

                      <div>
                        <span>Member Since</span>
                        <strong>
                          {teacher.createdAt
                            ? new Date(teacher.createdAt).toLocaleDateString()
                            : "Not available"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Information panel */}
              <section className="teacher-info-panel">
                <div className="teacher-info-panel-icon">
                  <BookOpen size={24} />
                </div>

                <div>
                  <h3>Teacher Portal Information</h3>
                  <p>
                    Your profile information is managed by the
                    university administrator. If your name, email,
                    Teacher ID, or department is incorrect, please
                    contact the administrator.
                  </p>
                </div>
              </section>
            </>
          ) : (
            <div className="teacher-empty-state">
              <UserRound size={38} />
              <h3>Teacher profile not available</h3>
              <p>
                Your teacher profile could not be loaded.
                Please contact the administrator.
              </p>

              <button onClick={fetchTeacherProfile}>
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          )}

          <footer className="teacher-footer">
            <p>
              © {new Date().getFullYear()} Debre Markos University.
              All rights reserved.
            </p>
            <span>Student Registration System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default TeacherDashboard;
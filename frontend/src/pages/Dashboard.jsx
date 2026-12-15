
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  CreditCard,
  Bell,
  Settings,
  LogOut,
  Search,
  Menu,
  TrendingUp,
  Clock,
  UserRound,
  RefreshCw,
  AlertCircle,
  Mail,
  Phone,
  Building2,
  IdCard,
  User,
  CalendarDays
} from "lucide-react";

import api from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  // States
  const [students, setStudents] = useState([]);
  const [student, setStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Current logged-in user
  let currentUser = null;

  try {
    currentUser = JSON.parse(
      sessionStorage.getItem("user") || "null"
    );
  } catch {
    currentUser = null;
  }

  const role = currentUser?.role?.toLowerCase();

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  // Admin: Fetch all students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student");

      console.log("ALL STUDENTS:", response.data);

      setStudents(response.data.students || []);

    } catch (err) {
      console.error("Students loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  };

  // Student: Fetch own profile
  const fetchStudent = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student/me");

      console.log("MY STUDENT PROFILE:", response.data);

      setStudent(response.data.student || null);

    } catch (err) {
      console.error("Student profile error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch data according to role
  console.log("CURRENT USER:", currentUser);
console.log("CURRENT ROLE:", role);
  useEffect(() => {
    if (role === "admin") {
      fetchStudents();
    } else if (role === "student") {
      fetchStudent();
    } else {
      setError("Your account role is not authorized.");
      setLoading(false);
    }
  }, [role]);

  // Search students (Admin)
  const filteredStudents = students.filter((item) => {
    const search = searchTerm.toLowerCase();

    return (
      item.student_name?.toLowerCase().includes(search) ||
      item.studentId?.toLowerCase().includes(search) ||
      item.department?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)
    );
  });

  // Student profile details
  const profileDetails = student
    ? [
        {
          label: "Student Name",
          value: student.student_name,
          icon: User
        },
        {
          label: "Student ID",
          value: student.studentId,
          icon: IdCard
        },
        {
          label: "Department",
          value: student.department,
          icon: Building2
        },
        {
          label: "Student Type",
          value: student.studentType,
          icon: GraduationCap
        },
        {
          label: "Gender",
          value: student.gender,
          icon: UserRound
        },
        {
          label: "Email",
          value: student.email,
          icon: Mail
        },
        {
          label: "Phone",
          value: student.phone,
          icon: Phone
        }
      ]
    : [];

  // Admin statistics
  const stats = [
    {
      title: "Total Students",
      value: loading ? "..." : students.length,
      description: "Registered students",
      icon: Users,
      color: "blue"
    },
    {
      title: "Total Courses",
      value: "—",
      description: "Course records",
      icon: BookOpen,
      color: "purple"
    },
    {
      title: "Total Teachers",
      value: "—",
      description: "Teacher records",
      icon: GraduationCap,
      color: "green"
    },
    {
      title: "Pending Requests",
      value: "—",
      description: "Registration requests",
      icon: Clock,
      color: "orange"
    }
  ];

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>DMU Portal</h2>
            <span>Student Management</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav className="side-nav">

          <a href="#overview" className="nav-link active">
            <LayoutDashboard size={19} />
            Overview
          </a>

          {role === "admin" && (
            <>
              <a href="#students" className="nav-link">
                <Users size={19} />
                Students
              </a>

              <a href="#courses" className="nav-link">
                <BookOpen size={19} />
                Courses
              </a>

              <a href="#teachers" className="nav-link">
                <GraduationCap size={19} />
                Teachers
              </a>

              <a href="#registrations" className="nav-link">
                <ClipboardList size={19} />
                Registrations
              </a>

              <a href="#payments" className="nav-link">
                <CreditCard size={19} />
                Payments
              </a>
            </>
          )}

          {role === "student" && (
            <>
              <a href="#my-profile" className="nav-link">
                <UserRound size={19} />
                My Profile
              </a>

              <a href="#my-courses" className="nav-link">
                <BookOpen size={19} />
                My Courses
              </a>

              <a href="#my-registrations" className="nav-link">
                <ClipboardList size={19} />
                My Registrations
              </a>

              <a href="#my-payments" className="nav-link">
                <CreditCard size={19} />
                My Payments
              </a>
            </>
          )}

          <a href="#notifications" className="nav-link">
            <Bell size={19} />
            Notifications
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a href="#settings" className="nav-link">
            <Settings size={19} />
            Settings
          </a>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

          <div className="sidebar-footer">
            © 2026 Debre Markos University
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="overview">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              aria-label="Menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>
                {role === "admin"
                  ? "Admin Dashboard"
                  : "Student Dashboard"}
              </h1>

              <p>
                Welcome back! Manage your university activities.
              </p>
            </div>

          </div>

          <div className="topbar-right">

            {role === "admin" && (
              <div className="search-box">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                />
              </div>
            )}

            <button
              className="notification-btn"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span></span>
            </button>

            <div className="profile">

              <div className="profile-avatar">
                <UserRound size={21} />
              </div>

              <div className="profile-info">
                <strong>
                  {currentUser?.name || "User"}
                </strong>

                <span>{role || "Unknown Role"}</span>
              </div>

            </div>

          </div>

        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">

          <div>
            <span className="welcome-tag">
              DMU UNIVERSITY PORTAL
            </span>

            <h2>
              Welcome, {currentUser?.name || "User"}!
            </h2>

            <p>
              {role === "admin"
                ? "Manage students, courses, teachers and academic activities."
                : "Welcome to your student portal. View your academic information here."}
            </p>
          </div>

          <div className="welcome-art">
            <GraduationCap
              size={88}
              strokeWidth={1.2}
            />
          </div>

        </section>

        {/* LOADING */}
        {loading && (
          <div className="empty-state">
            <RefreshCw size={25} />
            <p>Loading your dashboard...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="error-state">
            <AlertCircle size={25} />
            <p>{error}</p>

            <button
              onClick={
                role === "admin"
                  ? fetchStudents
                  : fetchStudent
              }
            >
              Try Again
            </button>
          </div>
        )}

        {/* ADMIN DASHBOARD */}
        {!loading && !error && role === "admin" && (
          <>
            <section className="stats-grid">

              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    className="stat-card"
                    key={item.title}
                  >
                    <div className={`stat-icon ${item.color}`}>
                      <Icon size={23} />
                    </div>

                    <p>{item.title}</p>

                    <div className="stat-bottom">
                      <h2>{item.value}</h2>

                      <span className={`stat-change ${item.color}`}>
                        {item.description}
                      </span>
                    </div>
                  </article>
                );
              })}

            </section>

            <section className="content-grid">

              <div
                className="panel registration-panel"
                id="students"
              >

                <div className="panel-heading">

                  <div>
                    <h3>Registered Students</h3>
                    <p>Student records from database</p>
                  </div>

                  <button
                    className="view-all"
                    onClick={fetchStudents}
                    disabled={loading}
                  >
                    <RefreshCw size={13} />
                    Refresh
                  </button>

                </div>

                {filteredStudents.length === 0 ? (
                  <div className="empty-state">
                    <Users size={28} />
                    <p>
                      {students.length === 0
                        ? "No students found."
                        : "No matching students found."}
                    </p>
                  </div>
                ) : (
                  <div className="table-wrapper">

                    <table>
                      <thead>
                        <tr>
                          <th>Student ID</th>
                          <th>Student Name</th>
                          <th>Department</th>
                          <th>Email</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredStudents
                          .slice(0, 10)
                          .map((item) => (
                            <tr key={item._id}>
                              <td>
                                {item.studentId || "N/A"}
                              </td>

                              <td className="student-name">
                                {item.student_name || "N/A"}
                              </td>

                              <td>
                                {item.department || "N/A"}
                              </td>

                              <td>
                                {item.email || "N/A"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                  </div>
                )}

              </div>

              <div className="panel activity-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Quick Overview</h3>
                    <p>University management</p>
                  </div>

                  <TrendingUp
                    size={21}
                    className="activity-icon"
                  />
                </div>

                <div className="activity-item">
                  <div className="activity-symbol blue">
                    <Users size={18} />
                  </div>

                  <div>
                    <strong>Student Management</strong>
                    <span>Manage student records</span>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-symbol purple">
                    <BookOpen size={18} />
                  </div>

                  <div>
                    <strong>Course Management</strong>
                    <span>Organize academic courses</span>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-symbol green">
                    <GraduationCap size={18} />
                  </div>

                  <div>
                    <strong>Teacher Management</strong>
                    <span>Manage teacher information</span>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-symbol orange">
                    <CreditCard size={18} />
                  </div>

                  <div>
                    <strong>Payment Management</strong>
                    <span>Review student payments</span>
                  </div>
                </div>

              </div>

            </section>
          </>
        )}

        {/* STUDENT DASHBOARD */}
        {!loading && !error && role === "student" && (
          <section
            className="content-grid"
            id="my-profile"
          >

            <div className="panel registration-panel">

              <div className="panel-heading">
                <div>
                  <h3>My Student Profile</h3>
                  <p>Your personal academic information</p>
                </div>

                <button
                  className="view-all"
                  onClick={fetchStudent}
                >
                  <RefreshCw size={13} />
                  Refresh
                </button>
              </div>

              {student ? (
                <div className="profile-details">

                  {profileDetails.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        className="activity-item"
                        key={item.label}
                      >
                        <div className="activity-symbol blue">
                          <Icon size={18} />
                        </div>

                        <div>
                          <strong>{item.label}</strong>
                          <span>{item.value || "Not provided"}</span>
                        </div>
                      </div>
                    );
                  })}

                </div>
              ) : (
                <div className="empty-state">
                  <UserRound size={28} />
                  <p>Student profile not found.</p>
                </div>
              )}

            </div>

            <div className="panel activity-panel">

              <div className="panel-heading">
                <div>
                  <h3>My Academic Portal</h3>
                  <p>Student services</p>
                </div>

                <GraduationCap
                  size={21}
                  className="activity-icon"
                />
              </div>

              <div className="activity-item">
                <div className="activity-symbol blue">
                  <BookOpen size={18} />
                </div>

                <div>
                  <strong>My Courses</strong>
                  <span>View your registered courses</span>
                </div>
              </div>

              <div className="activity-item">
                <div className="activity-symbol purple">
                  <ClipboardList size={18} />
                </div>

                <div>
                  <strong>My Registrations</strong>
                  <span>Check registration status</span>
                </div>
              </div>

              <div className="activity-item">
                <div className="activity-symbol green">
                  <CreditCard size={18} />
                </div>

                <div>
                  <strong>My Payments</strong>
                  <span>View payment information</span>
                </div>
              </div>

              <div className="activity-item">
                <div className="activity-symbol orange">
                  <Bell size={18} />
                </div>

                <div>
                  <strong>Notifications</strong>
                  <span>Check university announcements</span>
                </div>
              </div>

            </div>

          </section>
        )}

        {/* FOOTER */}
        <footer className="dashboard-footer">
          Debre Markos University · Student Registration System
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;

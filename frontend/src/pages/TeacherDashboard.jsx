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
  Users,
  ClipboardList,
  PlusCircle,
  ArrowLeft,
  Send,
} from "lucide-react";

import api from "../services/api";
import "./TeacherDashboard.css";

function TeacherDashboard() {
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState(null);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);

  const [activePage, setActivePage] = useState("overview");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [score, setScore] = useState("");

  const getArray = (data, keys = []) => {
    if (Array.isArray(data)) return data;

    for (const key of keys) {
      if (Array.isArray(data?.[key])) return data[key];
      if (Array.isArray(data?.data?.[key])) return data.data[key];
    }

    if (Array.isArray(data?.data)) return data.data;
    return [];
  };

  const fetchTeacherProfile = async () => {
    try {
      setError("");
      const response = await api.get("/teacher/me");

      const profile =
        response.data?.teacher ||
        response.data?.profile ||
        response.data?.data?.teacher ||
        response.data?.data?.profile;

      if (!profile) {
        throw new Error("Teacher profile data was not found.");
      }

      setTeacher(profile);
      return profile;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your profile."
      );
      return null;
    }
  };

  const fetchCourses = async () => {
    try {
      setCoursesLoading(true);
      setError("");

      const response = await api.get("/teacher/my-courses");

      const result = getArray(response.data, [
        "courses",
        "offerings",
        "myCourses",
      ]);

      setCourses(result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your assigned courses."
      );
      setCourses([]);
    } finally {
      setCoursesLoading(false);
    }
  };

  const fetchStudents = async (courseOfferingId) => {
    if (!courseOfferingId) return;

    try {
      setStudentsLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/teacher/my-students?courseOfferingId=${encodeURIComponent(
          courseOfferingId
        )}`
      );

      const result = getArray(response.data, ["students"]);
      setStudents(result);
    } catch (err) {
      setStudents([]);
      setError(
        err.response?.data?.message ||
          "Unable to load students for this course."
      );
    } finally {
      setStudentsLoading(false);
    }
  };

  const loadDashboard = async () => {
    setRefreshing(true);

    await Promise.all([
      fetchTeacherProfile(),
      fetchCourses(),
    ]);

    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCourseSelect = async (course) => {
    const offeringId =
      course?._id ||
      course?.courseOffering?._id ||
      course?.offering?._id;

    if (!offeringId) {
      setError("Course offering ID was not found.");
      return;
    }

    setSelectedCourse(course);
    setSelectedStudent(null);
    setStudents([]);
    setActivePage("students");

    await fetchStudents(offeringId);
  };

  const handleAddGrade = async (event) => {
    event.preventDefault();

    if (!selectedStudent || !selectedCourse) {
      setError("Please select a course and student.");
      return;
    }

    const numericScore = Number(score);

    if (
      score === "" ||
      !Number.isFinite(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      setError("Enter a valid score between 0 and 100.");
      return;
    }

    const courseOfferingId =
      selectedCourse?._id ||
      selectedCourse?.courseOffering?._id ||
      selectedCourse?.offering?._id;

    const studentId =
      selectedStudent?._id ||
      selectedStudent?.student?._id;

    if (!courseOfferingId || !studentId) {
      setError("Student ID or course offering ID is missing.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.post("/teacher/add-grade", {
        studentId,
        courseOfferingId,
        score: numericScore,
      });

      setSuccess(
        `Grade submitted successfully for ${
          selectedStudent.student_name || selectedStudent.fullName || "student"
        }. The grade is awaiting administrator release.`
      );

      setScore("");
      setSelectedStudent(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit grade. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const closeSidebar = () => setSidebarOpen(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive =
    teacher?.isActive && teacher?.user?.isActive !== false;

  const teacherName =
    teacher?.fullName ||
    teacher?.user?.name ||
    "Teacher";

  const teacherEmail =
    teacher?.user?.email || "Email not available";

  const getCourseName = (course) =>
    course?.course?.courseName ||
    course?.course?.title ||
    course?.course?.name ||
    course?.courseName ||
    course?.title ||
    course?.name ||
    "Course";

  const getCourseCode = (course) =>
    course?.course?.courseCode ||
    course?.course?.code ||
    course?.courseCode ||
    course?.code ||
    "N/A";

  const getOfferingId = (course) =>
    course?._id ||
    course?.courseOffering?._id ||
    course?.offering?._id;

  const showPage = (page) => {
    setActivePage(page);
    setError("");
    setSuccess("");
    closeSidebar();
  };

  return (
    <div className="teacher-dashboard">
      {sidebarOpen && (
        <div
          className="teacher-overlay"
          onClick={closeSidebar}
        />
      )}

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

        <div className="teacher-sidebar-label">MAIN MENU</div>

        <nav className="teacher-navigation">
          <button
            className={`teacher-nav-link ${
              activePage === "overview" ? "active" : ""
            }`}
            onClick={() => showPage("overview")}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </button>

          <button
            className={`teacher-nav-link ${
              activePage === "profile" ? "active" : ""
            }`}
            onClick={() => showPage("profile")}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </button>

          <button
            className={`teacher-nav-link ${
              activePage === "courses" ? "active" : ""
            }`}
            onClick={() => {
              showPage("courses");
              fetchCourses();
            }}
          >
            <BookOpen size={19} />
            <span>My Courses</span>
          </button>

          <button
            className={`teacher-nav-link ${
              activePage === "students" ? "active" : ""
            }`}
            onClick={() => showPage("courses")}
          >
            <Users size={19} />
            <span>My Students</span>
          </button>
        </nav>

        <div className="teacher-sidebar-label">ACCOUNT</div>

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

      <main className="teacher-main">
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
              onClick={loadDashboard}
              disabled={refreshing}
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
          {error && (
            <div className="teacher-alert teacher-alert-error">
              <AlertCircle size={20} />
              <span>{error}</span>
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {success && (
            <div className="teacher-alert teacher-alert-success">
              <CheckCircle2 size={20} />
              <span>{success}</span>
              <button onClick={() => setSuccess("")}>×</button>
            </div>
          )}

          {loading ? (
            <div className="teacher-loading">
              <div className="teacher-loader" />
              <p>Loading your teacher dashboard...</p>
            </div>
          ) : (
            <>
              {activePage === "overview" && (
                <>
                  <section className="teacher-welcome">
                    <div className="teacher-welcome-content">
                      <span className="teacher-welcome-tag">
                        <GraduationCap size={16} />
                        TEACHER PORTAL
                      </span>
                      <h2>
                        Welcome back, {teacherName.split(" ")[0]}!
                      </h2>
                      <p>
                        Manage your assigned courses, view approved
                        students and submit student grades.
                      </p>
                    </div>

                    <div className="teacher-welcome-icon">
                      <GraduationCap size={85} strokeWidth={1.2} />
                    </div>
                  </section>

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
                        <BookOpen size={23} />
                      </div>
                      <div>
                        <span>Assigned Courses</span>
                        <h3>{courses.length}</h3>
                        <small>My teaching courses</small>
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

                  <section className="teacher-quick-actions">
                    <div className="teacher-section-heading">
                      <div>
                        <span>QUICK ACCESS</span>
                        <h2>Teaching Management</h2>
                        <p>Choose an activity to continue.</p>
                      </div>
                    </div>

                    <div className="teacher-action-grid">
                      <button
                        className="teacher-action-card"
                        onClick={() => {
                          showPage("courses");
                          fetchCourses();
                        }}
                      >
                        <BookOpen size={27} />
                        <strong>My Courses</strong>
                        <span>View assigned courses</span>
                      </button>

                      <button
                        className="teacher-action-card"
                        onClick={() => showPage("profile")}
                      >
                        <UserRound size={27} />
                        <strong>My Profile</strong>
                        <span>View account information</span>
                      </button>
                    </div>
                  </section>
                </>
              )}

              {activePage === "courses" && (
                <section className="teacher-page-section">
                  <div className="teacher-section-heading">
                    <div>
                      <span>ACADEMIC MANAGEMENT</span>
                      <h2>My Assigned Courses</h2>
                      <p>Select a course to see its approved students.</p>
                    </div>

                    <button
                      className="teacher-refresh-button"
                      onClick={fetchCourses}
                      disabled={coursesLoading}
                    >
                      <RefreshCw size={16} />
                      Refresh
                    </button>
                  </div>

                  {coursesLoading ? (
                    <div className="teacher-loading">
                      <div className="teacher-loader" />
                      <p>Loading assigned courses...</p>
                    </div>
                  ) : courses.length === 0 ? (
                    <div className="teacher-empty-state">
                      <BookOpen size={38} />
                      <h3>No assigned courses</h3>
                      <p>
                        No course offerings have been assigned to your
                        teacher account yet. Contact the administrator.
                      </p>
                    </div>
                  ) : (
                    <div className="teacher-course-grid">
                      {courses.map((course) => (
                        <article
                          className="teacher-course-card"
                          key={getOfferingId(course)}
                        >
                          <div className="teacher-course-icon">
                            <BookOpen size={25} />
                          </div>

                          <span className="teacher-course-label">
                            ASSIGNED COURSE
                          </span>

                          <h3>{getCourseName(course)}</h3>

                          <p>
                            Course Code: <strong>{getCourseCode(course)}</strong>
                          </p>

                          <div className="teacher-course-meta">
                            <span>
                              <CalendarDays size={15} />
                              {course.semester || "Semester not set"}
                            </span>
                            <span>
                              <Users size={15} />
                              Capacity: {course.capacity ?? "N/A"}
                            </span>
                          </div>

                          <button
                            className="teacher-primary-button"
                            onClick={() => handleCourseSelect(course)}
                          >
                            <Users size={17} />
                            View Students
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activePage === "students" && (
                <section className="teacher-page-section">
                  <button
                    className="teacher-back-button"
                    onClick={() => {
                      setSelectedStudent(null);
                      showPage("courses");
                    }}
                  >
                    <ArrowLeft size={17} />
                    Back to Courses
                  </button>

                  <div className="teacher-section-heading">
                    <div>
                      <span>COURSE STUDENTS</span>
                      <h2>
                        {selectedCourse
                          ? getCourseName(selectedCourse)
                          : "My Students"}
                      </h2>
                      <p>
                        Only approved registrations are displayed here.
                      </p>
                    </div>
                  </div>

                  {studentsLoading ? (
                    <div className="teacher-loading">
                      <div className="teacher-loader" />
                      <p>Loading approved students...</p>
                    </div>
                  ) : students.length === 0 ? (
                    <div className="teacher-empty-state">
                      <Users size={38} />
                      <h3>No approved students found</h3>
                      <p>
                        There are currently no approved students registered
                        for this course.
                      </p>
                    </div>
                  ) : (
                    <div className="teacher-table-wrapper">
                      <table className="teacher-student-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Student ID</th>
                            <th>Department</th>
                            <th>Student Type</th>
                            <th>Action</th>
                          </tr>
                        </thead>

                        <tbody>
                          {students.map((item) => {
                            const student = item.student || item;

                            return (
                              <tr key={student._id}>
                                <td>
                                  <strong>
                                    {student.student_name ||
                                      student.fullName ||
                                      "Student"}
                                  </strong>
                                  <small>{student.email || "No email"}</small>
                                </td>

                                <td>{student.studentId || "N/A"}</td>
                                <td>{student.department || "N/A"}</td>
                                <td>{student.studentType || "N/A"}</td>

                                <td>
                                  <button
                                    className="teacher-grade-button"
                                    onClick={() => {
                                      setSelectedStudent(student);
                                      setScore("");
                                      setError("");
                                      setSuccess("");
                                    }}
                                  >
                                    <PlusCircle size={16} />
                                    Add Grade
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {selectedStudent && (
                    <div className="teacher-grade-panel">
                      <div className="teacher-section-heading">
                        <div>
                          <span>GRADE ENTRY</span>
                          <h2>Add Student Grade</h2>
                          <p>
                            Student:{" "}
                            <strong>
                              {selectedStudent.student_name ||
                                selectedStudent.fullName ||
                                "Student"}
                            </strong>
                          </p>
                        </div>

                        <button
                          className="teacher-back-button"
                          onClick={() => setSelectedStudent(null)}
                        >
                          <X size={17} />
                          Cancel
                        </button>
                      </div>

                      <form
                        className="teacher-grade-form"
                        onSubmit={handleAddGrade}
                      >
                        <label htmlFor="teacher-score">
                          Student Score (0–100)
                        </label>

                        <input
                          id="teacher-score"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          placeholder="Enter student score"
                          value={score}
                          onChange={(event) => setScore(event.target.value)}
                          required
                        />

                        <p className="teacher-grade-note">
                          <AlertCircle size={15} />
                          Submitted grades remain pending until an
                          administrator releases them.
                        </p>

                        <button
                          type="submit"
                          className="teacher-primary-button"
                          disabled={submitting}
                        >
                          <Send size={17} />
                          {submitting ? "Submitting..." : "Submit Grade"}
                        </button>
                      </form>
                    </div>
                  )}
                </section>
              )}

              {activePage === "profile" && (
                <section className="teacher-profile-section">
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
                        <UserRound size={19} />
                        <div>
                          <span>Full Name</span>
                          <strong>{teacher?.fullName || teacherName}</strong>
                        </div>
                      </div>

                      <div className="teacher-info-item">
                        <Hash size={19} />
                        <div>
                          <span>Teacher ID</span>
                          <strong>{teacher?.teacherId || "Not assigned"}</strong>
                        </div>
                      </div>

                      <div className="teacher-info-item">
                        <Mail size={19} />
                        <div>
                          <span>Email Address</span>
                          <strong>{teacherEmail}</strong>
                        </div>
                      </div>

                      <div className="teacher-info-item">
                        <Building2 size={19} />
                        <div>
                          <span>Department</span>
                          <strong>
                            {teacher?.department || "Not assigned"}
                          </strong>
                        </div>
                      </div>

                      <div className="teacher-info-item">
                        <ShieldCheck size={19} />
                        <div>
                          <span>Account Role</span>
                          <strong>Teacher</strong>
                        </div>
                      </div>

                      <div className="teacher-info-item">
                        <CalendarDays size={19} />
                        <div>
                          <span>Member Since</span>
                          <strong>
                            {teacher?.createdAt
                              ? new Date(
                                  teacher.createdAt
                                ).toLocaleDateString()
                              : "Not available"}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <section className="teacher-info-panel">
                    <div className="teacher-info-panel-icon">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <h3>Teacher Portal Information</h3>
                      <p>
                        Your profile information is managed by the
                        university administrator. Contact the administrator
                        if your account information is incorrect.
                      </p>
                    </div>
                  </section>
                </section>
              )}
            </>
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
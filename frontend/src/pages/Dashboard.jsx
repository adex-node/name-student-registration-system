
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
  LogOut,
  Search,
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
  Plus,
  X,
  Edit,
  UserX,
  UserCheck,
  Award
} from "lucide-react";

import api from "../services/api";

import CourseManagement from "./admin/CourseManagement";
import OfferingManagement from "./admin/OfferingManagement";
import TeacherManagement from "../components/TeacherManagement";
import RegistrationManagement from "../components/RegistrationManagement";
import GradeManagement from "../components/admin/GradeManagement";
import PaymentNotification from "../components/PaymentNotification";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  // CURRENT USER
  let currentUser = null;

  try {
    currentUser = JSON.parse(
      sessionStorage.getItem("user") || "null"
    );
  } catch {
    currentUser = null;
  }

  const role = currentUser?.role?.toLowerCase();

  // MAIN STATES
  const [students, setStudents] = useState([]);
  const [student, setStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // REGISTRATION STATES
  const [offerings, setOfferings] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [registeringId, setRegisteringId] = useState(null);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState("");

  // GRADE STATES
  const [myGrades, setMyGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [gradesError, setGradesError] = useState("");

  // CREATE STUDENT STATES
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    student_name: "",
    studentId: "",
    department: "",
    gender: "",
    studentType: "",
    email: "",
    phone: "",
    password: ""
  });

  // EDIT STUDENT STATES
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [updating, setUpdating] = useState(false);

  const [editData, setEditData] = useState({
    student_name: "",
    email: "",
    phone: "",
    department: "",
    gender: ""
  });

  // SCROLL TO SECTION
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  // ADMIN: FETCH STUDENTS
  const fetchStudents = async (search = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student", {
        params: search.trim()
          ? { search: search.trim() }
          : {}
      });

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

  // STUDENT: FETCH PROFILE
  const fetchStudent = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student/me");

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

  // STUDENT: FETCH REGISTRATION DATA
  const fetchStudentRegistrationData = async () => {
    try {
      setRegistrationLoading(true);
      setRegistrationError("");

      const [offeringsResponse, registrationsResponse] =
        await Promise.all([
          api.get("/offerings"),
          api.get("/registration/my")
        ]);

      setOfferings(
        offeringsResponse.data.offerings || []
      );

      setMyRegistrations(
        registrationsResponse.data.registrations || []
      );
    } catch (err) {
      console.error("Registration data error:", err);

      setRegistrationError(
        err.response?.data?.message ||
        "Unable to load course registration data."
      );
    } finally {
      setRegistrationLoading(false);
    }
  };

  // STUDENT: FETCH MY RELEASED GRADES
  const fetchMyGrades = async () => {
    try {
      setGradesLoading(true);
      setGradesError("");

      const response = await api.get("/greade/my_grades");

      setMyGrades(response.data.grades || []);
    } catch (err) {
      console.error("Grades loading error:", err);

      setGradesError(
        err.response?.data?.message ||
        "Unable to load your grades."
      );
    } finally {
      setGradesLoading(false);
    }
  };

  // STUDENT: REGISTER COURSE
  const handleRegisterCourse = async (offeringId) => {
    try {
      setRegisteringId(offeringId);
      setRegistrationError("");
      setRegistrationSuccess("");

      const response = await api.post("/registration", {
        courseOfferingId: offeringId
      });

      setRegistrationSuccess(
        response.data.message ||
        "Course registration submitted successfully."
      );

      await fetchStudentRegistrationData();
    } catch (err) {
      console.error("Course registration error:", err);

      setRegistrationError(
        err.response?.data?.message ||
        "Unable to register for this course."
      );
    } finally {
      setRegisteringId(null);
    }
  };

  // INITIAL DATA LOADING
  useEffect(() => {
    if (role === "admin") {
      fetchStudents();
    } else if (role === "student") {
      fetchStudent();
      fetchStudentRegistrationData();
      fetchMyGrades();
    } else {
      setError("Your account role is not authorized.");
      setLoading(false);
    }
  }, [role]);

  // SEARCH
  const handleSearch = (e) => {
    const value = e.target.value;

    setSearchTerm(value);
    fetchStudents(value);
  };

  // CREATE FORM CHANGE
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // RESET CREATE FORM
  const resetForm = () => {
    setFormData({
      student_name: "",
      studentId: "",
      department: "",
      gender: "",
      studentType: "",
      email: "",
      phone: "",
      password: ""
    });

    setFormError("");
  };

  // CREATE STUDENT
  const handleCreateStudent = async (e) => {
    e.preventDefault();

    setCreating(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const response = await api.post("/student", formData);

      setSuccessMessage(
        response.data.message ||
        "Student created successfully!"
      );

      resetForm();
      setShowCreateForm(false);

      await fetchStudents(searchTerm);
    } catch (err) {
      console.error("Create student error:", err);

      setFormError(
        err.response?.data?.message ||
        "Unable to create student."
      );
    } finally {
      setCreating(false);
    }
  };

  // OPEN EDIT FORM
  const handleEditClick = (item) => {
    setEditingStudentId(item._id);

    setEditData({
      student_name: item.student_name || "",
      email: item.email || "",
      phone: item.phone || "",
      department: item.department || "",
      gender: item.gender || ""
    });

    setShowEditForm(true);
    setShowCreateForm(false);
    setFormError("");
    setSuccessMessage("");
  };

  // EDIT FORM CHANGE
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // UPDATE STUDENT
  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    if (!editingStudentId) {
      setFormError("Student ID is missing.");
      return;
    }

    setUpdating(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const response = await api.put(
        `/student/${editingStudentId}`,
        editData
      );

      setSuccessMessage(
        response.data.message ||
        "Student updated successfully!"
      );

      setShowEditForm(false);
      setEditingStudentId(null);

      await fetchStudents(searchTerm);
    } catch (err) {
      console.error("Update student error:", err);

      setFormError(
        err.response?.data?.message ||
        "Unable to update student."
      );
    } finally {
      setUpdating(false);
    }
  };

  // DEACTIVATE STUDENT
  const handleDeactivateStudent = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this student?"
    );

    if (!confirmed) return;

    setFormError("");
    setSuccessMessage("");

    try {
      const response = await api.delete(`/student/${studentId}`);

      setSuccessMessage(
        response.data.message ||
        "Student deactivated successfully."
      );

      await fetchStudents(searchTerm);
    } catch (err) {
      console.error("Deactivate error:", err);

      setFormError(
        err.response?.data?.message ||
        "Failed to deactivate student."
      );
    }
  };

  // REACTIVATE STUDENT
  const handleReactivateStudent = async (studentId) => {
    setFormError("");
    setSuccessMessage("");

    try {
      const response = await api.patch(
        `/student/${studentId}/reactivate`
      );

      setSuccessMessage(
        response.data.message ||
        "Student reactivated successfully."
      );

      await fetchStudents(searchTerm);
    } catch (err) {
      console.error("Reactivate error:", err);

      setFormError(
        err.response?.data?.message ||
        "Failed to reactivate student."
      );
    }
  };

  // CLOSE EDIT FORM
  const closeEditForm = () => {
    setShowEditForm(false);
    setEditingStudentId(null);

    setEditData({
      student_name: "",
      email: "",
      phone: "",
      department: "",
      gender: ""
    });

    setFormError("");
  };

  // STUDENT PROFILE DETAILS
  const profileDetails = student
    ? [
        { label: "Student Name", value: student.student_name, icon: User },
        { label: "Student ID", value: student.studentId, icon: IdCard },
        { label: "Department", value: student.department, icon: Building2 },
        {
          label: "Student Type",
          value: student.studentType,
          icon: GraduationCap
        },
        { label: "Gender", value: student.gender, icon: UserRound },
        { label: "Email", value: student.email, icon: Mail },
        { label: "Phone", value: student.phone, icon: Phone }
      ]
    : [];

  // ADMIN STATISTICS
  const stats = [
    {
      title: "Total Students",
      value: students.length,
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

          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection("overview")}
          >
            <LayoutDashboard size={19} />
            Overview
          </button>

          {role === "admin" && (
            <>
              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("students")}
              >
                <Users size={19} />
                Students
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("courses")}
              >
                <BookOpen size={19} />
                Courses
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("teachers")}
              >
                <GraduationCap size={19} />
                Teachers
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("registrations")}
              >
                <ClipboardList size={19} />
                Registrations
              </button>

              {/* GRADE MANAGEMENT NAVIGATION */}
              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("grades")}
              >
                <Award size={19} />
                Grade Management
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("payments")}
              >
                <CreditCard size={19} />
                Payments
              </button>
            </>
          )}

          {role === "student" && (
            <>
              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("my-profile")}
              >
                <UserRound size={19} />
                My Profile
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("my-courses")}
              >
                <BookOpen size={19} />
                Available Courses
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("my-registrations")}
              >
                <ClipboardList size={19} />
                My Registrations
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("my-grades")}
              >
                <Award size={19} />
                My Grades
              </button>

              <button
                type="button"
                className="nav-link"
                onClick={() => scrollToSection("my-payments")}
              >
                <CreditCard size={19} />
                My Payments
              </button>
            </>
          )}

          <button
            type="button"
            className="nav-link"
            onClick={() => scrollToSection("notifications")}
          >
            <Bell size={19} />
            Notifications
          </button>

        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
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
                  placeholder="Search by name, ID, email or department..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            )}

            <button
              type="button"
              className="notification-btn"
              aria-label="Notifications"
              onClick={() => scrollToSection("notifications")}
            >
              <Bell size={20} />
              <span></span>
            </button>

            <div className="profile">
              <div className="profile-avatar">
                <UserRound size={21} />
              </div>

              <div className="profile-info">
                <strong>{currentUser?.name || "User"}</strong>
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
            <GraduationCap size={88} strokeWidth={1.2} />
          </div>
        </section>

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div className="success-message">
            {successMessage}

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* FORM ERROR */}
        {formError && !showCreateForm && !showEditForm && (
          <div className="error-state">
            <AlertCircle size={20} />
            <p>{formError}</p>

            <button
              type="button"
              onClick={() => setFormError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="empty-state">
            <RefreshCw size={25} />
            <p>Loading your dashboard...</p>
          </div>
        )}

        {/* MAIN ERROR */}
        {!loading && error && (
          <div className="error-state">
            <AlertCircle size={25} />
            <p>{error}</p>

            <button
              type="button"
              onClick={() =>
                role === "admin"
                  ? fetchStudents(searchTerm)
                  : fetchStudent()
              }
            >
              Try Again
            </button>
          </div>
        )}

        {/* ADMIN DASHBOARD */}
        {!loading && !error && role === "admin" && (
          <>

            {/* STATISTICS */}
            <section className="stats-grid">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <article className="stat-card" key={item.title}>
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

            {/* STUDENT MANAGEMENT */}
            <section className="content-grid">

              <div
                className="panel registration-panel"
                id="students"
              >

                <div className="panel-heading">
                  <div>
                    <h3>Registered Students</h3>

                    <p>
                      {searchTerm
                        ? `Search results for "${searchTerm}"`
                        : "Student records from database"}
                    </p>
                  </div>

                  <div className="student-actions">
                    <button
                      type="button"
                      className="view-all"
                      onClick={() => {
                        setShowCreateForm(true);
                        setShowEditForm(false);
                        setFormError("");
                        setSuccessMessage("");
                      }}
                    >
                      <Plus size={15} />
                      Add Student
                    </button>

                    <button
                      type="button"
                      className="view-all"
                      onClick={() => fetchStudents(searchTerm)}
                      disabled={loading}
                    >
                      <RefreshCw size={13} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* CREATE FORM */}
                {showCreateForm && (
                  <div className="create-student-form">

                    <div className="panel-heading">
                      <div>
                        <h3>Create Student Account</h3>
                        <p>Enter the student's information</p>
                      </div>

                      <button
                        type="button"
                        className="view-all"
                        onClick={() => {
                          setShowCreateForm(false);
                          resetForm();
                        }}
                      >
                        <X size={17} />
                        Close
                      </button>
                    </div>

                    {formError && (
                      <div className="error-state">
                        <AlertCircle size={18} />
                        <p>{formError}</p>
                      </div>
                    )}

                    <form onSubmit={handleCreateStudent}>

                      <div className="form-grid">

                        <div className="form-group">
                          <label>Student Name</label>

                          <input
                            type="text"
                            name="student_name"
                            value={formData.student_name}
                            onChange={handleFormChange}
                            placeholder="Enter student name"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Student ID</label>

                          <input
                            type="text"
                            name="studentId"
                            value={formData.studentId}
                            onChange={handleFormChange}
                            placeholder="Example: DMU31"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Email</label>

                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleFormChange}
                            placeholder="student@example.com"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Phone</label>

                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleFormChange}
                            placeholder="Enter phone number"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Department</label>

                          <input
                            type="text"
                            name="department"
                            value={formData.department}
                            onChange={handleFormChange}
                            placeholder="Example: Computer Science"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Gender</label>

                          <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleFormChange}
                            required
                          >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Student Type</label>

                          <select
                            name="studentType"
                            value={formData.studentType}
                            onChange={handleFormChange}
                            required
                          >
                            <option value="">Select student type</option>
                            <option value="Regular">Regular</option>
                            <option value="Extension">Extension</option>
                            <option value="Distance">Distance</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Temporary Password</label>

                          <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleFormChange}
                            placeholder="Minimum 6 characters"
                            minLength={6}
                            required
                          />
                        </div>

                      </div>

                      <div className="form-actions">

                        <button
                          type="button"
                          className="view-all"
                          onClick={resetForm}
                          disabled={creating}
                        >
                          Clear
                        </button>

                        <button
                          type="submit"
                          className="view-all"
                          disabled={creating}
                        >
                          {creating
                            ? "Creating..."
                            : "Create Student"}
                        </button>

                      </div>

                    </form>
                  </div>
                )}

                {/* EDIT FORM */}
                {showEditForm && (
                  <div className="create-student-form">

                    <div className="panel-heading">
                      <div>
                        <h3>Edit Student Information</h3>
                        <p>Update the selected student's details</p>
                      </div>

                      <button
                        type="button"
                        className="view-all"
                        onClick={closeEditForm}
                      >
                        <X size={17} />
                        Close
                      </button>
                    </div>

                    {formError && (
                      <div className="error-state">
                        <AlertCircle size={18} />
                        <p>{formError}</p>
                      </div>
                    )}

                    <form onSubmit={handleUpdateStudent}>

                      <div className="form-grid">

                        <div className="form-group">
                          <label>Student Name</label>

                          <input
                            type="text"
                            name="student_name"
                            value={editData.student_name}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Email</label>

                          <input
                            type="email"
                            name="email"
                            value={editData.email}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Phone</label>

                          <input
                            type="tel"
                            name="phone"
                            value={editData.phone}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Department</label>

                          <input
                            type="text"
                            name="department"
                            value={editData.department}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label>Gender</label>

                          <select
                            name="gender"
                            value={editData.gender}
                            onChange={handleEditChange}
                            required
                          >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </div>

                      </div>

                      <div className="form-actions">

                        <button
                          type="button"
                          className="view-all"
                          onClick={closeEditForm}
                          disabled={updating}
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className="view-all"
                          disabled={updating}
                        >
                          {updating
                            ? "Updating..."
                            : "Save Changes"}
                        </button>

                      </div>

                    </form>
                  </div>
                )}

                {/* STUDENTS TABLE */}
                {students.length === 0 ? (
                  <div className="empty-state">
                    <Users size={28} />

                    <p>
                      {searchTerm
                        ? "No matching students found."
                        : "No students found."}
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
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {students.slice(0, 10).map((item) => (
                          <tr key={item._id}>

                            <td>{item.studentId || "N/A"}</td>

                            <td className="student-name">
                              {item.student_name || "N/A"}
                            </td>

                            <td>{item.department || "N/A"}</td>
                            <td>{item.email || "N/A"}</td>

                            <td>
                              <span
                                className={
                                  item.status === "inactive"
                                    ? "status-inactive"
                                    : "status-active"
                                }
                              >
                                {item.status || "active"}
                              </span>
                            </td>

                            <td>
                              <div className="student-actions">

                                <button
                                  type="button"
                                  className="view-all"
                                  onClick={() => handleEditClick(item)}
                                  disabled={item.status === "inactive"}
                                  title={
                                    item.status === "inactive"
                                      ? "Reactivate this student before editing"
                                      : "Edit student"
                                  }
                                >
                                  <Edit size={14} />
                                  Edit
                                </button>

                                {item.status !== "inactive" ? (
                                  <button
                                    type="button"
                                    className="view-all"
                                    onClick={() =>
                                      handleDeactivateStudent(item._id)
                                    }
                                  >
                                    <UserX size={14} />
                                    Deactivate
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="view-all"
                                    onClick={() =>
                                      handleReactivateStudent(item._id)
                                    }
                                  >
                                    <UserCheck size={14} />
                                    Reactivate
                                  </button>
                                )}

                              </div>
                            </td>

                          </tr>
                        ))}
                      </tbody>

                    </table>

                  </div>
                )}

              </div>

              {/* QUICK OVERVIEW */}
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

            {/* COURSE MANAGEMENT */}
            <section id="courses" className="dashboard-section">
              <CourseManagement />
            </section>

            {/* TEACHER MANAGEMENT */}
            <section id="teachers" className="dashboard-section">
              <TeacherManagement />
            </section>

            {/* REGISTRATION MANAGEMENT */}
            <section
              id="registrations"
              className="dashboard-section"
            >
              <RegistrationManagement />
            </section>

            {/* OFFERING MANAGEMENT */}
            <section className="dashboard-section">
              <OfferingManagement />
            </section>

            {/* ADMIN GRADE MANAGEMENT */}
            <section
              id="grades"
              className="dashboard-section grade-management-section"
            >
              <GradeManagement />
            </section>

            {/* ADMIN PAYMENT AND NOTIFICATION */}
            <section id="payments" className="dashboard-section">
              <PaymentNotification
                role={role}
                student={student}
                students={students}
              />
            </section>

          </>
        )}

        {/* STUDENT DASHBOARD */}
        {!loading && !error && role === "student" && (
          <>

            {/* STUDENT PROFILE */}
            <section className="content-grid" id="my-profile">

              <div className="panel registration-panel">

                <div className="panel-heading">
                  <div>
                    <h3>My Student Profile</h3>
                    <p>Your personal academic information</p>
                  </div>

                  <button
                    type="button"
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
                        <div className="activity-item" key={item.label}>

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

              {/* STUDENT SERVICES */}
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
                    <strong>Available Courses</strong>
                    <span>Browse and register for courses</span>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-symbol purple">
                    <ClipboardList size={18} />
                  </div>

                  <div>
                    <strong>My Registrations</strong>
                    <span>Check your registration status</span>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-symbol green">
                    <Award size={18} />
                  </div>

                  <div>
                    <strong>My Grades</strong>
                    <span>View officially released results</span>
                  </div>
                </div>

              </div>

            </section>

            {/* AVAILABLE COURSES */}
            <section
              className="panel registration-panel"
              id="my-courses"
            >

              <div className="panel-heading">
                <div>
                  <h3>Available Course Offerings</h3>
                  <p>Choose a course from your department</p>
                </div>

                <button
                  type="button"
                  className="view-all"
                  onClick={fetchStudentRegistrationData}
                  disabled={registrationLoading}
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>

              {registrationSuccess && (
                <div className="success-message">
                  {registrationSuccess}

                  <button
                    type="button"
                    onClick={() => setRegistrationSuccess("")}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {registrationError && (
                <div className="error-state">
                  <AlertCircle size={18} />
                  <p>{registrationError}</p>
                </div>
              )}

              {registrationLoading ? (
                <div className="empty-state">
                  <RefreshCw size={22} />
                  <p>Loading course offerings...</p>
                </div>
              ) : offerings.length === 0 ? (
                <div className="empty-state">
                  <BookOpen size={25} />
                  <p>No course offerings available.</p>
                </div>
              ) : (
                <div className="table-wrapper">

                  <table>

                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Department</th>
                        <th>Teacher</th>
                        <th>Semester</th>
                        <th>Academic Year</th>
                        <th>Capacity</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {offerings.map((offering) => {
                        const course = offering.course || {};

                        const alreadyRegistered = myRegistrations.some(
                          (registration) =>
                            String(registration.courseOffering?._id) ===
                            String(offering._id)
                        );

                        const sameDepartment =
                          student?.department?.trim().toLowerCase() ===
                          course.department?.trim().toLowerCase();

                        const courseName =
                          course.courseName ||
                          course.name ||
                          course.title ||
                          course.courseCode ||
                          "Course";

                        return (
                          <tr key={offering._id}>

                            <td>
                              <strong>{courseName}</strong>
                            </td>

                            <td>{course.department || "N/A"}</td>

                            <td>
                              {offering.teacher?.user?.name || "Not assigned"}
                            </td>

                            <td>{offering.semester || "N/A"}</td>
                            <td>{offering.academicYear || "N/A"}</td>

                            <td>
                              {offering.enrolledCount ?? 0} /{" "}
                              {offering.capacity ?? "N/A"}
                            </td>

                            <td>
                              {alreadyRegistered ? (
                                <span className="status-active">
                                  Registered
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="view-all"
                                  disabled={
                                    registeringId === offering._id ||
                                    !sameDepartment
                                  }
                                  onClick={() =>
                                    handleRegisterCourse(offering._id)
                                  }
                                >
                                  {registeringId === offering._id
                                    ? "Registering..."
                                    : sameDepartment
                                      ? "Register"
                                      : "Not Your Department"}
                                </button>
                              )}
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>

                  </table>

                </div>
              )}

            </section>

            {/* MY REGISTRATIONS */}
            <section
              className="panel registration-panel"
              id="my-registrations"
            >

              <div className="panel-heading">
                <div>
                  <h3>My Course Registrations</h3>
                  <p>Track your course registration status</p>
                </div>

                <button
                  type="button"
                  className="view-all"
                  onClick={fetchStudentRegistrationData}
                  disabled={registrationLoading}
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>

              {registrationError && (
                <div className="error-state">
                  <AlertCircle size={18} />
                  <p>{registrationError}</p>
                </div>
              )}

              {registrationLoading ? (
                <div className="empty-state">
                  <RefreshCw size={22} />
                  <p>Loading your registrations...</p>
                </div>
              ) : myRegistrations.length === 0 ? (
                <div className="empty-state">
                  <ClipboardList size={25} />
                  <p>
                    You have not registered for any courses yet.
                  </p>
                </div>
              ) : (
                <div className="table-wrapper">

                  <table>

                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Semester</th>
                        <th>Academic Year</th>
                        <th>Registered Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {myRegistrations.map((registration) => {
                        const offering = registration.courseOffering || {};
                        const course = offering.course || {};

                        const courseName =
                          course.courseName ||
                          course.name ||
                          course.title ||
                          course.courseCode ||
                          "Course";

                        return (
                          <tr key={registration._id}>

                            <td>{courseName}</td>
                            <td>{offering.semester || "N/A"}</td>
                            <td>{offering.academicYear || "N/A"}</td>

                            <td>
                              {registration.registeredAt
                                ? new Date(
                                    registration.registeredAt
                                  ).toLocaleDateString()
                                : "N/A"}
                            </td>

                            <td>
                              <span
                                className={`status-${registration.status}`}
                              >
                                {registration.status}
                              </span>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>

                  </table>

                </div>
              )}

            </section>

            {/* MY GRADES */}
            <section
              className="panel registration-panel"
              id="my-grades"
            >

              <div className="panel-heading">
                <div>
                  <h3>My Academic Grades</h3>
                  <p>
                    View your officially released academic results.
                  </p>
                </div>

                <button
                  type="button"
                  className="view-all"
                  onClick={fetchMyGrades}
                  disabled={gradesLoading}
                >
                  <RefreshCw size={14} />
                  {gradesLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {gradesError && (
                <div className="error-state">
                  <AlertCircle size={18} />
                  <p>{gradesError}</p>
                </div>
              )}

              {gradesLoading ? (
                <div className="empty-state">
                  <RefreshCw size={22} />
                  <p>Loading your grades...</p>
                </div>
              ) : myGrades.length === 0 ? (
                <div className="empty-state">
                  <Award size={30} />
                  <p>No released grades available yet.</p>

                  <span>
                    Your results will appear here after they are officially
                    released.
                  </span>
                </div>
              ) : (
                <div className="table-wrapper">

                  <table>

                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Course</th>
                        <th>Semester</th>
                        <th>Academic Year</th>
                        <th>Score</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {myGrades.map((grade, index) => {
                        const offering = grade.courseOffering || {};
                        const course = offering.course || {};

                        const courseName =
                          course.courseName ||
                          course.name ||
                          course.title ||
                          course.courseCode ||
                          "Course";

                        return (
                          <tr key={grade._id}>

                            <td>{index + 1}</td>

                            <td>
                              <strong>{courseName}</strong>
                            </td>

                            <td>{offering.semester || "N/A"}</td>
                            <td>{offering.academicYear || "N/A"}</td>

                            <td>
                              <strong>{grade.score}/100</strong>
                            </td>

                            <td>
                              <span className="status-active">
                                {grade.status}
                              </span>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>

                  </table>

                </div>
              )}

            </section>

            {/* STUDENT PAYMENT AND NOTIFICATION */}
            <PaymentNotification
              role={role}
              student={student}
              students={students}
            />

          </>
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

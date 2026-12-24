
import { useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import api from "../../services/api";
import "./CourseManagement.css";

function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    courseName: "",
    courseCode: "",
    creditHours: "",
    department: ""
  };

  const [formData, setFormData] = useState(initialForm);

  // FETCH COURSES
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/course");

      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // FORM INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // OPEN CREATE FORM
  const openCreateForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (course) => {
    setEditingId(course._id);

    setFormData({
      courseName: course.courseName,
      courseCode: course.courseCode,
      creditHours: String(course.creditHours),
      department: course.department
    });

    setError("");
    setShowForm(true);
  };

  // CREATE OR UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...formData,
        courseName: formData.courseName.trim(),
        courseCode: formData.courseCode.trim().toUpperCase(),
        department: formData.department.trim(),
        creditHours: Number(formData.creditHours)
      };

      if (
        !payload.courseName ||
        !payload.courseCode ||
        !payload.department ||
        !payload.creditHours
      ) {
        setError("Please fill in all fields.");
        return;
      }

      if (editingId) {
        await api.put(`/course/${editingId}`, payload);
        setSuccess("Course updated successfully.");
      } else {
        await api.post("/course", payload);
        setSuccess("Course created successfully.");
      }

      setShowForm(false);
      setFormData(initialForm);
      setEditingId(null);

      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE COURSE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/course/${id}`);

      setSuccess("Course deleted successfully.");
      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete course."
      );
    }
  };

  // SEARCH
  const filteredCourses = courses.filter((course) => {
    const query = searchTerm.toLowerCase();

    return (
      course.courseName.toLowerCase().includes(query) ||
      course.courseCode.toLowerCase().includes(query) ||
      course.department.toLowerCase().includes(query)
    );
  });

  return (
    <section className="course-management" id="courses">

      <div className="course-header">
        <div>
          <h2>
            <BookOpen size={24} />
            Course Management
          </h2>
          <p>Manage university academic courses.</p>
        </div>

        <button
          className="course-add-btn"
          onClick={openCreateForm}
          type="button"
        >
          <Plus size={18} />
          Add Course
        </button>
      </div>

      {success && (
        <div className="course-success">
          {success}
        </div>
      )}

      {error && (
        <div className="course-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="course-toolbar">
        <div className="course-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search course name, code or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button
          className="course-refresh-btn"
          onClick={fetchCourses}
          type="button"
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {showForm && (
        <div className="course-form-panel">

          <div className="course-form-heading">
            <h3>
              {editingId ? "Edit Course" : "Create New Course"}
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="course-form-grid">

              <label>
                Course Name
                <input
                  name="courseName"
                  value={formData.courseName}
                  onChange={handleChange}
                  placeholder="Database Management"
                  required
                />
              </label>

              <label>
                Course Code
                <input
                  name="courseCode"
                  value={formData.courseCode}
                  onChange={handleChange}
                  placeholder="CS305"
                  required
                />
              </label>

              <label>
                Credit Hours
                <input
                  name="creditHours"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.creditHours}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Department
                <input
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Computer Science"
                  minLength="3"
                  required
                />
              </label>

            </div>

            <div className="course-form-actions">
              <button
                type="button"
                className="course-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="course-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Course"
                    : "Create Course"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="course-table-panel">

        <div className="course-table-heading">
          <h3>All Courses</h3>
          <span>{filteredCourses.length} courses</span>
        </div>

        {loading ? (
          <p className="course-empty">Loading courses...</p>
        ) : filteredCourses.length === 0 ? (
          <p className="course-empty">No courses found.</p>
        ) : (
          <div className="course-table-scroll">
            <table className="course-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Credit Hours</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course._id}>
                    <td>{course.courseCode}</td>
                    <td>{course.courseName}</td>
                    <td>{course.creditHours}</td>
                    <td>{course.department}</td>

                    <td>
                      <div className="course-actions">
                        <button
                          type="button"
                          title="Edit course"
                          onClick={() => openEditForm(course)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete course"
                          onClick={() => handleDelete(course._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </section>
  );
}

export default CourseManagement;

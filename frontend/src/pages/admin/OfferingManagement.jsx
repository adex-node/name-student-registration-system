
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  Plus,
  RefreshCw,
  Trash2,
  UserRound,
  X
} from "lucide-react";

import api from "../../services/api";
import "./OfferingManagement.css";

function OfferingManagement() {
  const [offerings, setOfferings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    courseId: "",
    teacherId: "",
    semester: "",
    academicYear: "",
    capacity: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [offeringRes, courseRes, teacherRes] =
        await Promise.all([
          api.get("/offerings"),
          api.get("/course"),
          api.get("/teacher")
        ]);

      setOfferings(offeringRes.data.offerings || []);
      setCourses(courseRes.data.courses || []);
      setTeachers(teacherRes.data.teachers || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load course offerings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/offerings", {
        ...formData,
        capacity: Number(formData.capacity)
      });

      setSuccess("Course offering created successfully!");

      setFormData({
        courseId: "",
        teacherId: "",
        semester: "",
        academicYear: "",
        capacity: ""
      });

      setShowForm(false);
      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create course offering."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this offering?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/offerings/${id}`);

      setSuccess("Course offering deleted successfully!");
      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete offering."
      );
    }
  };

  return (
    <section className="offering-management" id="offerings">

      <div className="offering-header">
        <div>
          <h2>Course Offering Management</h2>
          <p>Create offerings and assign teachers to courses.</p>
        </div>

        <div className="offering-actions">
          <button
            className="offering-refresh"
            onClick={fetchData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="offering-add"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close" : "Create Offering"}
          </button>
        </div>
      </div>

      {error && (
        <div className="offering-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="offering-message success">
          {success}
        </div>
      )}

      {showForm && (
        <form
          className="offering-form"
          onSubmit={handleCreate}
        >
          <h3>Create New Course Offering</h3>

          <div className="offering-form-grid">

            <div>
              <label>Course</label>
              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
                required
              >
                <option value="">Select Course</option>

                {courses.map((course) => (
                  <option
                    key={course._id}
                    value={course._id}
                  >
                    {course.courseCode} - {course.courseName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Assign Teacher</label>
              <select
                name="teacherId"
                value={formData.teacherId}
                onChange={handleChange}
                required
              >
                <option value="">Select Teacher</option>

                {teachers
                  .filter(
                    (teacher) =>
                      teacher.isActive !== false &&
                      teacher.user?.isActive !== false
                  )
                  .map((teacher) => (
                    <option
                      key={teacher._id}
                      value={teacher._id}
                    >
                      {teacher.fullName} ({teacher.teacherId})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label>Semester</label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                required
              >
                <option value="">Select Semester</option>
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
                <option value="Summer">Summer</option>
              </select>
            </div>

            <div>
              <label>Academic Year</label>
              <input
                type="text"
                name="academicYear"
                placeholder="Example: 2026/2027"
                value={formData.academicYear}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Student Capacity</label>
              <input
                type="number"
                name="capacity"
                min="1"
                placeholder="Enter capacity"
                value={formData.capacity}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <button
            type="submit"
            className="offering-submit"
            disabled={saving}
          >
            {saving ? "Creating..." : "Create Offering"}
          </button>
        </form>
      )}

      <div className="offering-summary">
        <div>
          <BookOpen size={23} />
          <span>Total Offerings</span>
          <strong>{offerings.length}</strong>
        </div>

        <div>
          <GraduationCap size={23} />
          <span>Available Courses</span>
          <strong>{courses.length}</strong>
        </div>

        <div>
          <UserRound size={23} />
          <span>Available Teachers</span>
          <strong>
            {teachers.filter(
              (t) => t.isActive !== false && t.user?.isActive !== false
            ).length}
          </strong>
        </div>
      </div>

      <div className="offering-table-wrapper">

        <h3>All Course Offerings</h3>

        {loading ? (
          <p className="offering-empty">Loading offerings...</p>
        ) : offerings.length === 0 ? (
          <p className="offering-empty">
            No course offerings found.
          </p>
        ) : (
          <table className="offering-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Teacher</th>
                <th>Semester</th>
                <th>Academic Year</th>
                <th>Capacity</th>
                <th>Enrolled</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {offerings.map((offering) => (
                <tr key={offering._id}>
                  <td>
                    <strong>
                      {offering.course?.courseCode || "N/A"}
                    </strong>
                    <small>
                      {offering.course?.courseName || "Unknown"}
                    </small>
                  </td>

                  <td>
                    {offering.teacher?.fullName || "Not assigned"}
                    <small>
                      {offering.teacher?.teacherId || ""}
                    </small>
                  </td>

                  <td>{offering.semester}</td>
                  <td>{offering.academicYear}</td>
                  <td>{offering.capacity}</td>
                  <td>{offering.enrolledCount}</td>

                  <td>
                    <button
                      className="offering-delete"
                      onClick={() => handleDelete(offering._id)}
                      title="Delete offering"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </section>
  );
}

export default OfferingManagement;

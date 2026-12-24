
import { useEffect, useState } from "react";
import {
  RefreshCw,
  GraduationCap,
  Mail,
  Building2,
  Plus,
  X,
  Pencil,
  Save
} from "lucide-react";
import api from "../services/api";

const emptyForm = {
  fullName: "",
  teacherId: "",
  department: "",
  email: "",
  password: ""
};

function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teacher");
      setTeachers(response.data.teachers || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load teachers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (teacher) => {
    setEditingId(teacher._id);
    setFormData({
      fullName: teacher.fullName || "",
      teacherId: teacher.teacherId || "",
      department: teacher.department || "",
      email: teacher.user?.email || "",
      password: ""
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        const { password, ...updateData } = formData;

        await api.put(`/teacher/${editingId}`, updateData);

        setSuccess("Teacher updated successfully!");
      } else {
        await api.post("/teacher", formData);

        setSuccess("Teacher created successfully!");
      }

      closeForm();
      await fetchTeachers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        (editingId
          ? "Failed to update teacher."
          : "Failed to create teacher.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel" id="teachers">
      <div className="panel-heading">
        <div>
          <h3>Teacher Management</h3>
          <p>Manage university teacher accounts</p>
        </div>

        <div>
          <button
            type="button"
            className="view-all"
            onClick={fetchTeachers}
            disabled={loading}
          >
            <RefreshCw size={14} /> Refresh
          </button>

          <button
            type="button"
            className="view-all"
            onClick={() => {
              if (showForm) {
                closeForm();
              } else {
                openAddForm();
              }
            }}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            {showForm ? "Close" : "Add Teacher"}
          </button>
        </div>
      </div>

      {success && <p className="success-message">{success}</p>}
      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="teacher-form">
          <h3>{editingId ? "Edit Teacher" : "Create New Teacher"}</h3>

          <input
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <input
            name="teacherId"
            placeholder="Teacher ID"
            value={formData.teacherId}
            onChange={handleChange}
            required
          />

          <input
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {!editingId && (
            <input
              type="password"
              name="password"
              placeholder="Initial Password (minimum 6 characters)"
              value={formData.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          )}

          <button type="submit" disabled={saving}>
            {saving ? (
              "Saving..."
            ) : editingId ? (
              <>
                <Save size={14} /> Save Changes
              </>
            ) : (
              "Create Teacher"
            )}
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading teachers...</p>
      ) : teachers.length === 0 ? (
        <div className="empty-state">
          <GraduationCap size={28} />
          <p>No teachers found.</p>
        </div>
      ) : (
        <div className="teacher-list">
          {teachers.map((teacher) => (
            <div className="activity-item" key={teacher._id}>
              <div className="activity-symbol green">
                <GraduationCap size={18} />
              </div>

              <div>
                <strong>{teacher.fullName}</strong>
                <span>Teacher ID: {teacher.teacherId}</span>
                <span>
                  <Building2 size={13} /> {teacher.department}
                </span>
                <span>
                  <Mail size={13} /> {teacher.user?.email || "No email"}
                </span>
                <span>
                  Status: {teacher.isActive && teacher.user?.isActive
                    ? "Active"
                    : "Inactive"}
                </span>

                <button
                  type="button"
                  className="view-all"
                  onClick={() => openEditForm(teacher)}
                >
                  <Pencil size={14} /> Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default TeacherManagement;

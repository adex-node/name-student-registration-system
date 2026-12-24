
import { useEffect, useState } from "react";

import {
  RefreshCw,
  GraduationCap,
  Mail,
  Building2,
  Plus,
  X,
  Pencil,
  Save,
  UserX,
  UserCheck
} from "lucide-react";

import api from "../services/api";

const initialFormData = {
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
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [formData, setFormData] = useState(initialFormData);

  // GET ALL TEACHERS
  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teacher");

      setTeachers(response.data.teachers || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teachers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setFormData({ ...initialFormData });

    setError("");
    setSuccess("");

    setShowForm(true);
  };

  // OPEN EDIT FORM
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

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...initialFormData });
  };

  // CREATE OR UPDATE TEACHER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        const {
          password,
          ...updateData
        } = formData;

        await api.put(
          `/teacher/${editingId}`,
          updateData
        );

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

  // DEACTIVATE TEACHER
  const handleDeactivate = async (teacher) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${teacher.fullName}?`
    );

    if (!confirmed) return;

    try {
      setActionId(teacher._id);
      setError("");
      setSuccess("");

      await api.delete(`/teacher/${teacher._id}`);

      setSuccess("Teacher deactivated successfully!");

      await fetchTeachers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to deactivate teacher."
      );
    } finally {
      setActionId(null);
    }
  };

  // REACTIVATE TEACHER
  const handleReactivate = async (teacher) => {
    const confirmed = window.confirm(
      `Are you sure you want to reactivate ${teacher.fullName}?`
    );

    if (!confirmed) return;

    try {
      setActionId(teacher._id);
      setError("");
      setSuccess("");

      await api.patch(
        `/teacher/${teacher._id}/reactivate`,
        {}
      );

      setSuccess("Teacher reactivated successfully!");

      await fetchTeachers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to reactivate teacher."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <section className="panel" id="teachers">

      {/* HEADER */}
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
            <RefreshCw size={14} />
            Refresh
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
            {showForm ? (
              <X size={14} />
            ) : (
              <Plus size={14} />
            )}

            {showForm ? "Close" : "Add Teacher"}
          </button>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <p className="success-message">
          {success}
        </p>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="teacher-form"
        >
          <h3>
            {editingId
              ? "Edit Teacher"
              : "Create New Teacher"}
          </h3>

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="teacherId"
            placeholder="Teacher ID"
            value={formData.teacherId}
            onChange={handleChange}
            required
          />

          <input
            type="text"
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

          <button
            type="submit"
            disabled={saving}
          >
            {saving ? (
              "Saving..."
            ) : editingId ? (
              <>
                <Save size={14} />
                Save Changes
              </>
            ) : (
              <>
                <Plus size={14} />
                Create Teacher
              </>
            )}
          </button>

          <button
            type="button"
            className="view-all"
            onClick={closeForm}
            disabled={saving}
          >
            Cancel
          </button>
        </form>
      )}

      {/* TEACHER LIST */}
      {loading ? (
        <p>Loading teachers...</p>
      ) : teachers.length === 0 ? (
        <div className="empty-state">
          <GraduationCap size={28} />
          <p>No teachers found.</p>
        </div>
      ) : (
        <div className="teacher-list">

          {teachers.map((teacher) => {
            const isActive =
              teacher.isActive && teacher.user?.isActive;

            return (
              <div
                className="activity-item"
                key={teacher._id}
              >
                <div className="activity-symbol green">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <strong>
                    {teacher.fullName}
                  </strong>

                  <span>
                    Teacher ID: {teacher.teacherId}
                  </span>

                  <span>
                    <Building2 size={13} />
                    {teacher.department}
                  </span>

                  <span>
                    <Mail size={13} />
                    {teacher.user?.email || "No email"}
                  </span>

                  <span>
                    Status: {isActive ? "Active" : "Inactive"}
                  </span>

                  {/* EDIT BUTTON */}
                  <button
                    type="button"
                    className="view-all"
                    onClick={() => openEditForm(teacher)}
                    disabled={actionId === teacher._id}
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  {/* DEACTIVATE / REACTIVATE */}
                  {isActive ? (
                    <button
                      type="button"
                      className="view-all"
                      onClick={() => handleDeactivate(teacher)}
                      disabled={actionId === teacher._id}
                    >
                      <UserX size={14} />
                      {actionId === teacher._id
                        ? "Please wait..."
                        : "Deactivate"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="view-all"
                      onClick={() => handleReactivate(teacher)}
                      disabled={actionId === teacher._id}
                    >
                      <UserCheck size={14} />
                      {actionId === teacher._id
                        ? "Please wait..."
                        : "Reactivate"}
                    </button>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}

export default TeacherManagement;

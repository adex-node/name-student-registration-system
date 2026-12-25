
import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import api from "../services/api";
import "./RegistrationManagement.css";

function RegistrationManagement() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/registration/register");

      setRegistrations(response.data.registrations || []);
    } catch (err) {
      console.error("Registration loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load registrations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status} this registration?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/registration/register/${id}`,
        { status }
      );

      setRegistrations((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: response.data.registration.status }
            : item
        )
      );

      setSuccess(
        `Registration ${status} successfully.`
      );
    } catch (err) {
      console.error("Registration update error:", err);
      setError(
        err.response?.data?.message ||
        `Unable to ${status} registration.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredRegistrations = registrations.filter((item) => {
    if (filter === "all") return true;
    return item.status === filter;
  });

  const pendingCount = registrations.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedCount = registrations.filter(
    (item) => item.status === "approved"
  ).length;

  const rejectedCount = registrations.filter(
    (item) => item.status === "rejected"
  ).length;

  return (
    <section
      className="panel registration-panel admin-registrations"
      id="registrations"
    >
      <div className="panel-heading">
        <div>
          <h3>Course Registrations</h3>
          <p>Review and manage student course requests.</p>
        </div>

        <button
          className="view-all"
          type="button"
          onClick={fetchRegistrations}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="registration-summary">
        <div>
          <span>Total</span>
          <strong>{registrations.length}</strong>
        </div>
        <div>
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>
        <div>
          <span>Approved</span>
          <strong>{approvedCount}</strong>
        </div>
        <div>
          <span>Rejected</span>
          <strong>{rejectedCount}</strong>
        </div>
      </div>

      {success && (
        <div className="registration-success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="registration-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="registration-filters">
        {["all", "pending", "approved", "rejected"].map(
          (status) => (
            <button
              key={status}
              type="button"
              className={filter === status ? "active" : ""}
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          )
        )}
      </div>

      {loading ? (
        <div className="registration-empty">
          <RefreshCw className="spin" size={25} />
          <p>Loading registrations...</p>
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="registration-empty">
          <ClipboardList size={30} />
          <p>No {filter === "all" ? "" : filter} registrations found.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Academic Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRegistrations.map((item) => {
                const student = item.student || {};
                const offering = item.courseOffering || {};
                const course = offering.course || {};

                const courseName =
                  course.courseName ||
                  course.name ||
                  course.title ||
                  course.courseCode ||
                  "Unknown Course";

                return (
                  <tr key={item._id}>
                    <td>{student.studentId || "N/A"}</td>
                    <td>
                      {student.student_name ||
                        student.fullName ||
                        "N/A"}
                    </td>
                    <td>{courseName}</td>
                    <td>{offering.semester || "N/A"}</td>
                    <td>{offering.academicYear || "N/A"}</td>
                    <td>
                      <span className={`registration-status ${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      {item.status === "pending" ? (
                        <div className="registration-actions">
                          <button
                            type="button"
                            className="approve-btn"
                            disabled={updatingId === item._id}
                            onClick={() =>
                              handleStatusUpdate(item._id, "approved")
                            }
                          >
                            <CheckCircle size={14} />
                            Approve
                          </button>

                          <button
                            type="button"
                            className="reject-btn"
                            disabled={updatingId === item._id}
                            onClick={() =>
                              handleStatusUpdate(item._id, "rejected")
                            }
                          >
                            <XCircle size={14} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="registration-completed">
                          No action
                        </span>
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
  );
}

export default RegistrationManagement;

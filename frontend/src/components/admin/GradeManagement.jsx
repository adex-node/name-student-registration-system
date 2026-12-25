
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Award,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import api from "../../services/api";

const GradeManagement = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchGrades = async () => {
    try {
      setLoading(true);
      setError("");

      // Admin route: fetch all grades
      const response = await api.get("/greade/all");

      setGrades(response.data.grades || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load grades. Check the backend route."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRelease = async (gradeId) => {
    const confirmed = window.confirm(
      "Are you sure you want to release this grade?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.patch(`/greade/release/${gradeId}`);

      setSuccess("Grade released successfully.");
      fetchGrades();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to release grade."
      );
    }
  };

  useEffect(() => {
    fetchGrades();
  }, []);

  return (
    <div className="grade-management">
      <div className="grade-header">
        <div>
          <h2>
            <Award size={24} /> Grade Management
          </h2>
          <p>View student grades and release pending results.</p>
        </div>

        <button
          className="grade-refresh"
          onClick={fetchGrades}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="grade-message error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="grade-message success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      <div className="grade-summary">
        <div className="grade-summary-card">
          <span>Total Grades</span>
          <strong>{grades.length}</strong>
        </div>

        <div className="grade-summary-card">
          <span>Pending</span>
          <strong>
            {grades.filter((g) => g.status === "pending").length}
          </strong>
        </div>

        <div className="grade-summary-card">
          <span>Released</span>
          <strong>
            {grades.filter((g) => g.status === "released").length}
          </strong>
        </div>
      </div>

      <div className="grade-table-wrapper">
        <table className="grade-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Student</th>
              <th>Course</th>
              <th>Score</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading grades...</td>
              </tr>
            ) : grades.length === 0 ? (
              <tr>
                <td colSpan="6">No grades found.</td>
              </tr>
            ) : (
              grades.map((grade, index) => {
                const student = grade.student || {};
                const offering = grade.courseOffering || {};
                const course = offering.course || {};

                return (
                  <tr key={grade._id}>
                    <td>{index + 1}</td>

                    <td>
                      {student.fullName ||
                        student.name ||
                        student.studentId ||
                        "Student"}
                    </td>

                    <td>
                      {course.courseName ||
                        course.name ||
                        course.title ||
                        course.courseCode ||
                        "Course"}
                    </td>

                    <td>{grade.score ?? "-"} / 100</td>

                    <td>
                      <span
                        className={`grade-status ${grade.status}`}
                      >
                        {grade.status === "released" ? (
                          <CheckCircle size={14} />
                        ) : (
                          <Clock size={14} />
                        )}
                        {grade.status}
                      </span>
                    </td>

                    <td>
                      {grade.status === "pending" ? (
                        <button
                          className="grade-release-btn"
                          onClick={() => handleRelease(grade._id)}
                        >
                          Release Grade
                        </button>
                      ) : (
                        <span className="grade-released">
                          Released
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GradeManagement;

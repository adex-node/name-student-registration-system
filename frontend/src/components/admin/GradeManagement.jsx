
import { useEffect, useState, useCallback } from "react";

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
  const [loading, setLoading] = useState(true);
  const [releasingId, setReleasingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH ALL GRADES
  const fetchGrades = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/greade/all");

      const data = response.data;

      const gradeList = Array.isArray(data)
        ? data
        : Array.isArray(data.grades)
        ? data.grades
        : [];

      setGrades(gradeList);
    } catch (err) {
      console.error("Fetch grades error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load grades. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // RELEASE GRADE
  const handleRelease = async (gradeId) => {
    const confirmed = window.confirm(
      "Are you sure you want to release this grade?"
    );

    if (!confirmed) return;

    try {
      setReleasingId(gradeId);
      setError("");
      setSuccess("");

      await api.patch(`/greade/release/${gradeId}`);

      setSuccess("Grade released successfully.");

      await fetchGrades();
    } catch (err) {
      console.error("Release grade error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to release grade."
      );
    } finally {
      setReleasingId(null);
    }
  };

  // LOAD GRADES WHEN COMPONENT MOUNTS
  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  // SUMMARY
  const pendingGrades = grades.filter(
    (grade) => grade.status === "pending"
  );

  const releasedGrades = grades.filter(
    (grade) => grade.status === "released"
  );

  return (
    <div className="grade-management">

      {/* HEADER */}
      <div className="grade-header">
        <div>
          <h2>
            <Award size={24} />
            Grade Management
          </h2>

          <p>
            View student grades and release pending results.
          </p>
        </div>

        <button
          type="button"
          className="grade-refresh"
          onClick={fetchGrades}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="grade-message error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="grade-message success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grade-summary">

        <div className="grade-summary-card">
          <span>Total Grades</span>
          <strong>{grades.length}</strong>
        </div>

        <div className="grade-summary-card">
          <span>Pending</span>
          <strong>{pendingGrades.length}</strong>
        </div>

        <div className="grade-summary-card">
          <span>Released</span>
          <strong>{releasedGrades.length}</strong>
        </div>

      </div>

      {/* GRADE TABLE */}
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
                <td colSpan="6" className="grade-empty">
                  Loading grades...
                </td>
              </tr>
            ) : grades.length === 0 ? (
              <tr>
                <td colSpan="6" className="grade-empty">
                  No grades found.
                </td>
              </tr>
            ) : (
              grades.map((grade, index) => {
                const student = grade.student || {};
                const offering = grade.courseOffering || {};
                const course = offering.course || {};

                // CORRECT STUDENT NAME FIELD
                const studentName =
                  student.student_name ||
                  student.fullName ||
                  student.name ||
                  student.studentId ||
                  "Unknown Student";

                // COURSE NAME
                const courseName =
                  course.courseName ||
                  course.name ||
                  course.title ||
                  course.courseCode ||
                  "Unknown Course";

                const status = grade.status || "pending";

                return (
                  <tr key={grade._id}>

                    <td>{index + 1}</td>

                    <td>{studentName}</td>

                    <td>{courseName}</td>

                    <td>
                      {grade.score ?? "-"} / 100
                    </td>

                    <td>
                      <span className={`grade-status ${status}`}>
                        {status === "released" ? (
                          <CheckCircle size={14} />
                        ) : (
                          <Clock size={14} />
                        )}

                        {status}
                      </span>
                    </td>

                    <td>
                      {status === "pending" ? (
                        <button
                          type="button"
                          className="grade-release-btn"
                          onClick={() => handleRelease(grade._id)}
                          disabled={releasingId === grade._id}
                        >
                          {releasingId === grade._id
                            ? "Releasing..."
                            : "Release Grade"}
                        </button>
                      ) : (
                        <span className="grade-released">
                          <CheckCircle size={14} />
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

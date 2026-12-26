
import { useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  Award,
  CheckCircle,
  Clock,
  AlertCircle,
  GraduationCap
} from "lucide-react";

import api from "../../services/api";
import "./GradeManagement.css";

const GradeManagement = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [releasingId, setReleasingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH GRADES
  const fetchGrades = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/greade/all");

      const gradeList = Array.isArray(response.data)
        ? response.data
        : response.data?.grades || [];

      setGrades(gradeList);
    } catch (err) {
      console.error("Grade fetch error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "ውጤቶችን ማምጣት አልተቻለም።"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL LOAD
  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  // RELEASE GRADE
  const handleRelease = async (id) => {
    const confirmed = window.confirm(
      "ይህን ውጤት ለተማሪው ማሳየት ይፈልጋሉ?"
    );

    if (!confirmed) return;

    try {
      setReleasingId(id);
      setError("");
      setSuccess("");

      await api.patch(`/greade/release/${id}`);

      setSuccess("ውጤቱ በትክክል ተለቋል።");

      await fetchGrades();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "ውጤቱን መልቀቅ አልተቻለም።"
      );
    } finally {
      setReleasingId(null);
    }
  };

  const pendingGrades = grades.filter(
    (grade) => grade.status === "pending"
  );

  const releasedGrades = grades.filter(
    (grade) => grade.status === "released"
  );

  return (
    <section className="grade-management" id="grade-management">

      {/* HEADER */}
      <div className="grade-header">
        <div>
          <h2>
            <Award size={25} />
            Grade Management
          </h2>
          <p>View student grades and release pending results.</p>
        </div>

        <button
          type="button"
          className="grade-refresh"
          onClick={fetchGrades}
          disabled={loading || releasingId !== null}
        >
          <RefreshCw
            size={17}
            className={loading ? "refresh-spinning" : ""}
          />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="grade-message error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="grade-message success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grade-summary">
        <div className="grade-summary-card">
          <div className="summary-icon">
            <GraduationCap size={22} />
          </div>
          <span>Total Grades</span>
          <strong>{grades.length}</strong>
        </div>

        <div className="grade-summary-card">
          <div className="summary-icon pending-icon">
            <Clock size={22} />
          </div>
          <span>Pending</span>
          <strong>{pendingGrades.length}</strong>
        </div>

        <div className="grade-summary-card">
          <div className="summary-icon released-icon">
            <CheckCircle size={22} />
          </div>
          <span>Released</span>
          <strong>{releasedGrades.length}</strong>
        </div>
      </div>

      {/* TABLE */}
      <div className="grade-table-wrapper">
        <div className="grade-table-heading">
          <h3>All Student Grades</h3>
          <span>{grades.length} records</span>
        </div>

        <div className="grade-table-scroll">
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

                  const studentName =
                    student.student_name ||
                    student.fullName ||
                    student.name ||
                    student.studentId ||
                    "Unknown Student";

                  const courseName =
                    course.courseName ||
                    course.name ||
                    course.courseCode ||
                    "Unknown Course";

                  const status = grade.status || "pending";

                  return (
                    <tr key={grade._id}>
                      <td>{index + 1}</td>
                      <td>{studentName}</td>
                      <td>{courseName}</td>
                      <td>{grade.score ?? "-"} / 100</td>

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
                            disabled={
                              releasingId === grade._id ||
                              releasingId !== null
                            }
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

    </section>
  );
};

export default GradeManagement;

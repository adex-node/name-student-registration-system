
import { useEffect, useState } from "react";
import {
  CreditCard,
  Bell,
  RefreshCw,
  CheckCircle,
  XCircle,
  Trash2,
  Send,
  AlertCircle,
  FileImage
} from "lucide-react";

import api from "../services/api";

function PaymentNotification({ role, student, students = [] }) {
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sending, setSending] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [paymentForm, setPaymentForm] = useState({
    semester: "Semester 1",
    academicYear: "",
    amount: "",
    paymentMethod: "bank",
    transactionId: ""
  });

  const [receiptImage, setReceiptImage] = useState(null);

  const [notificationForm, setNotificationForm] = useState({
    student: "",
    title: "",
    message: "",
    type: "announcement"
  });

  const isExtension =
    String(student?.studentType || "").trim().toLowerCase() === "extension";

  // =========================
  // FETCH PAYMENTS
  // =========================
  const fetchPayments = async () => {
    try {
      setPaymentLoading(true);

      const endpoint =
        role === "admin"
          ? "/payment"
          : "/payment/my-payments";

      const response = await api.get(endpoint);

      setPayments(response.data.payments || []);
    } catch (err) {
      console.error("Payment loading error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to load payment information."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // =========================
  // FETCH NOTIFICATIONS
  // =========================
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);

      const response = await api.get("/notification/my");

      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Notification loading error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================
  useEffect(() => {
    if (role === "admin") {
      fetchPayments();
    }

    if (role === "student") {
      fetchNotifications();

      if (isExtension) {
        fetchPayments();
      }
    }
  }, [role, student?._id, isExtension]);

  // =========================
  // PAYMENT FORM CHANGE
  // =========================
  const handlePaymentChange = (e) => {
    const { name, value } = e.target;

    setPaymentForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =========================
  // SUBMIT PAYMENT
  // =========================
  const handleSubmitPayment = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!receiptImage) {
      setError("Please select your payment receipt.");
      return;
    }

    if (!receiptImage.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (receiptImage.size > 5 * 1024 * 1024) {
      setError("Receipt image must be smaller than 5MB.");
      return;
    }

    if (Number(paymentForm.amount) <= 0) {
      setError("Please enter a valid payment amount.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("semester", paymentForm.semester);
      formData.append("academicYear", paymentForm.academicYear);
      formData.append("amount", paymentForm.amount);
      formData.append("paymentMethod", paymentForm.paymentMethod);
      formData.append("transactionId", paymentForm.transactionId);
      formData.append("receiptImage", receiptImage);

      const response = await api.post("/payment", formData);

      setMessage(
        response.data.message ||
        "Payment submitted successfully. Waiting for admin verification."
      );

      setPaymentForm({
        semester: "Semester 1",
        academicYear: "",
        amount: "",
        paymentMethod: "bank",
        transactionId: ""
      });

      setReceiptImage(null);

      const fileInput = document.getElementById("payment-receipt");

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchPayments();
    } catch (err) {
      console.error("Payment submission error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to submit payment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // ADMIN VERIFY PAYMENT
  // =========================
  const handleVerifyPayment = async (paymentId, status) => {
    let rejectionReason = "";

    if (status === "rejected") {
      rejectionReason = window.prompt(
        "Enter the reason for rejecting this payment:"
      );

      if (!rejectionReason?.trim()) {
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${
        status === "paid" ? "approve" : "reject"
      } this payment?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await api.patch(
        `/payment/${paymentId}/verify`,
        status === "paid"
          ? { status: "paid" }
          : {
              status: "rejected",
              rejectionReason: rejectionReason.trim()
            }
      );

      setMessage(
        response.data.message || "Payment status updated successfully."
      );

      await fetchPayments();
    } catch (err) {
      console.error("Payment verification error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to update payment status."
      );
    }
  };

  // =========================
  // NOTIFICATION FORM CHANGE
  // =========================
  const handleNotificationChange = (e) => {
    const { name, value } = e.target;

    setNotificationForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =========================
  // ADMIN SEND NOTIFICATION
  // =========================
  const handleSendNotification = async (e) => {
    e.preventDefault();

    try {
      setSending(true);
      setError("");
      setMessage("");

      const response = await api.post(
        "/notification",
        notificationForm
      );

      setMessage(
        response.data.message || "Notification sent successfully."
      );

      setNotificationForm({
        student: "",
        title: "",
        message: "",
        type: "announcement"
      });
    } catch (err) {
      console.error("Send notification error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to send notification."
      );
    } finally {
      setSending(false);
    }
  };

  // =========================
  // MARK NOTIFICATION READ
  // =========================
  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.patch(`/notification/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update notification."
      );
    }
  };

  // =========================
  // DELETE NOTIFICATION
  // =========================
  const handleDeleteNotification = async (notificationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/notification/${notificationId}`);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );

      setMessage("Notification deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete notification."
      );
    }
  };

  // =========================
  // PAYMENT STATUS
  // =========================
  const statusClass = (status) => {
    if (status === "paid") return "status-approved";
    if (status === "rejected") return "status-rejected";

    return "status-pending";
  };

  return (
    <div className="payment-notification-container">

      {message && (
        <div className="success-message">
          {message}

          <button
            type="button"
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="error-state payment-error">
          <AlertCircle size={18} />

          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {/* =========================
          ADMIN PAYMENT MANAGEMENT
      ========================= */}
      {role === "admin" && (
        <section className="panel payment-panel" id="payments">

          <div className="panel-heading">
            <div>
              <h3>Payment Management</h3>
              <p>Review and verify Extension student payments.</p>
            </div>

            <button
              type="button"
              className="view-all"
              onClick={fetchPayments}
              disabled={paymentLoading}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {paymentLoading ? (
            <div className="empty-state">
              <RefreshCw size={22} />
              <p>Loading payments...</p>
            </div>
          ) : payments.length === 0 ? (
            <div className="empty-state">
              <CreditCard size={25} />
              <p>No payment records found.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Student ID</th>
                    <th>Semester</th>
                    <th>Year</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Transaction ID</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td>
                        {payment.student?.student_name || "N/A"}
                      </td>

                      <td>
                        {payment.student?.studentId || "N/A"}
                      </td>

                      <td>{payment.semester}</td>
                      <td>{payment.academicYear}</td>
                      <td>{payment.amount}</td>
                      <td>{payment.paymentMethod}</td>
                      <td>{payment.transactionId}</td>

                      <td>
                        <span className={statusClass(payment.status)}>
                          {payment.status}
                        </span>
                      </td>

                      <td>
                        {payment.status === "pending" ? (
                          <div className="payment-actions">
                            <button
                              type="button"
                              className="approve-btn"
                              onClick={() =>
                                handleVerifyPayment(payment._id, "paid")
                              }
                            >
                              <CheckCircle size={14} />
                              Approve
                            </button>

                            <button
                              type="button"
                              className="reject-btn"
                              onClick={() =>
                                handleVerifyPayment(payment._id, "rejected")
                              }
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span>Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* =========================
          STUDENT PAYMENT
      ========================= */}
      {role === "student" && (
        <section className="panel payment-panel" id="my-payments">

          <div className="panel-heading">
            <div>
              <h3>My Payments</h3>
              <p>Submit and track your payment records.</p>
            </div>

            <button
              type="button"
              className="view-all"
              onClick={fetchPayments}
              disabled={paymentLoading || !isExtension}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {!isExtension ? (
            <div className="payment-info">
              <CheckCircle size={22} />

              <div>
                <strong>Payment submission is not required.</strong>
                <p>
                  This payment service is available for Extension students only.
                </p>
              </div>
            </div>
          ) : (
            <>
              <form
                className="payment-form"
                onSubmit={handleSubmitPayment}
              >

                <div className="form-grid">

                  <div className="form-group">
                    <label>Semester</label>

                    <select
                      name="semester"
                      value={paymentForm.semester}
                      onChange={handlePaymentChange}
                      required
                    >
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Academic Year</label>

                    <input
                      name="academicYear"
                      value={paymentForm.academicYear}
                      onChange={handlePaymentChange}
                      placeholder="Example: 2026/2027"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Amount</label>

                    <input
                      type="number"
                      name="amount"
                      min="1"
                      value={paymentForm.amount}
                      onChange={handlePaymentChange}
                      placeholder="Enter payment amount"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Payment Method</label>

                    <select
                      name="paymentMethod"
                      value={paymentForm.paymentMethod}
                      onChange={handlePaymentChange}
                      required
                    >
                      <option value="bank">Bank</option>
                      <option value="telebirr">Telebirr</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Transaction ID</label>

                    <input
                      name="transactionId"
                      value={paymentForm.transactionId}
                      onChange={handlePaymentChange}
                      placeholder="Enter transaction ID"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      Payment Receipt <span>*</span>
                    </label>

                    <input
                      id="payment-receipt"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={(e) =>
                        setReceiptImage(e.target.files?.[0] || null)
                      }
                      required
                    />

                    {receiptImage && (
                      <p className="receipt-selected">
                        <FileImage size={15} />
                        {receiptImage.name}
                      </p>
                    )}

                    <small>
                      Accepted: JPG, PNG, WEBP. Maximum size: 5MB.
                    </small>
                  </div>

                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="submit-payment-btn"
                    disabled={submitting}
                  >
                    <CreditCard size={16} />

                    {submitting
                      ? "Submitting..."
                      : "Submit Payment"}
                  </button>
                </div>
              </form>

              {/* PAYMENT HISTORY */}
              <div className="payment-history">
                <h4>Payment History</h4>

                {paymentLoading ? (
                  <div className="empty-state">
                    <RefreshCw size={20} />
                    <p>Loading payment history...</p>
                  </div>
                ) : payments.length === 0 ? (
                  <div className="empty-state">
                    <CreditCard size={24} />
                    <p>You have no payment records yet.</p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Semester</th>
                          <th>Academic Year</th>
                          <th>Amount</th>
                          <th>Method</th>
                          <th>Transaction ID</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {payments.map((payment) => (
                          <tr key={payment._id}>
                            <td>{payment.semester}</td>
                            <td>{payment.academicYear}</td>
                            <td>{payment.amount}</td>
                            <td>{payment.paymentMethod}</td>
                            <td>{payment.transactionId}</td>

                            <td>
                              <span className={statusClass(payment.status)}>
                                {payment.status}
                              </span>
                            </td>

                            <td>
                              {payment.paymentDate
                                ? new Date(
                                    payment.paymentDate
                                  ).toLocaleDateString()
                                : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* =========================
          ADMIN SEND NOTIFICATION
      ========================= */}
      {role === "admin" && (
        <section className="panel notification-panel" id="notifications">

          <div className="panel-heading">
            <div>
              <h3>Send Student Notification</h3>
              <p>Send an announcement or message to a student.</p>
            </div>

            <Bell size={21} className="activity-icon" />
          </div>

          <form onSubmit={handleSendNotification}>
            <div className="form-grid">

              <div className="form-group">
                <label>Select Student</label>

                <select
                  name="student"
                  value={notificationForm.student}
                  onChange={handleNotificationChange}
                  required
                >
                  <option value="">Choose a student</option>

                  {students.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.student_name} ({item.studentId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Notification Type</label>

                <select
                  name="type"
                  value={notificationForm.type}
                  onChange={handleNotificationChange}
                  required
                >
                  <option value="announcement">Announcement</option>
                  <option value="payment">Payment</option>
                  <option value="grade">Grade</option>
                  <option value="registration">Registration</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title</label>

                <input
                  name="title"
                  value={notificationForm.title}
                  onChange={handleNotificationChange}
                  placeholder="Notification title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Message</label>

                <textarea
                  name="message"
                  value={notificationForm.message}
                  onChange={handleNotificationChange}
                  placeholder="Write your message..."
                  rows="4"
                  required
                />
              </div>

            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-payment-btn"
                disabled={sending}
              >
                <Send size={16} />

                {sending ? "Sending..." : "Send Notification"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* =========================
          STUDENT NOTIFICATIONS
      ========================= */}
      {role === "student" && (
        <section className="panel notification-panel" id="notifications">

          <div className="panel-heading">
            <div>
              <h3>My Notifications</h3>
              <p>University messages and announcements.</p>
            </div>

            <button
              type="button"
              className="view-all"
              onClick={fetchNotifications}
              disabled={notificationLoading}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {notificationLoading ? (
            <div className="empty-state">
              <RefreshCw size={22} />
              <p>Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <Bell size={25} />
              <p>You have no notifications.</p>
            </div>
          ) : (
            <div className="notification-list">

              {notifications.map((item) => (
                <article
                  className={`notification-card ${
                    item.isRead ? "read" : "unread"
                  }`}
                  key={item._id}
                >

                  <div className="notification-card-icon">
                    <Bell size={19} />
                  </div>

                  <div className="notification-card-content">
                    <strong>{item.title}</strong>

                    <p>{item.message}</p>

                    <span>
                      {item.type} ·{" "}
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ""}
                    </span>

                    <span className="notification-read-status">
                      {item.isRead ? "Read" : "Unread"}
                    </span>
                  </div>

                  <div className="notification-card-actions">

                    {!item.isRead && (
                      <button
                        type="button"
                        className="approve-btn"
                        onClick={() => handleMarkAsRead(item._id)}
                      >
                        <CheckCircle size={14} />
                        Mark read
                      </button>
                    )}

                    <button
                      type="button"
                      className="reject-btn"
                      onClick={() =>
                        handleDeleteNotification(item._id)
                      }
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>

                  </div>
                </article>
              ))}

            </div>
          )}
        </section>
      )}

    </div>
  );
}

export default PaymentNotification;

import { useEffect, useState } from "react";

const emptyForm = {
  first_name: "",
  last_name: "",
  contact: "",
  email: "",
  company: "",
  type: "Guest",
  purpose: "",
  employee_to_visit: "",
  department: "",
  date: "",
  start_time: "",
  end_time: "",
  id_presented: "",
  remarks: "",
};

const VISITOR_TYPES = [
  "Guest",
  "Client",
  "Contractor",
  "Supplier",
  "Applicant",
  "Other",
];

const DEPARTMENTS = [
  "HR",
  "Admin",
  "Finance",
  "IT",
  "Legal",
  "Maintenance",
  "Operations",
  "Other",
];

const ID_TYPES = [
  "Driver's License",
  "Passport",
  "National ID",
  "UMID",
  "Company ID",
  "School ID",
  "Other",
];

export default function PublicVisitorRegistration() {
  const [token, setToken] = useState("");
  const [card, setCard] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [registrationData, setRegistrationData] = useState(null);

    const [visitStatus, setVisitStatus] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    const parts = path.split("/").filter(Boolean);

    const visitorIndex = parts.indexOf("visitor");

    if (visitorIndex !== -1 && parts[visitorIndex + 1]) {
      setToken(parts[visitorIndex + 1]);
    } else {
      setError("Invalid visitor QR link.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;

    async function loadCard() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/public/visitor-card/${encodeURIComponent(token)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "This visitor card could not be verified."
          );
        }

        setCard(data.data);
      } catch (err) {
        setError(err.message || "Unable to verify visitor card.");
      } finally {
        setLoading(false);
      }
    }

    loadCard();
  }, [token]);

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!token) return;

    setSubmitting(true);
    setError("");

    fetch(`/api/public/visitor-card/${encodeURIComponent(token)}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(form),
    })
      .then(async (response) => {
      const text = await response.text();

      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("Invalid JSON response:", text);

        throw new Error(
          "The server returned an invalid response. Please check the backend."
        );
      }

      if (!response.ok) {
        if (response.status === 422 && data.errors) {
          const firstError = Object.values(data.errors)[0]?.[0];

          throw new Error(
            firstError || "Please check the information you entered."
          );
        }

        throw new Error(
          data.message || "Visitor registration failed."
        );
      }

      return data;
    })
      .then((data) => {
        setRegistrationData(data.data);
        setSuccess(true);
      })
      .catch((err) => {
        setError(err.message || "Visitor registration failed.");
      })
      .finally(() => {
        setSubmitting(false);
      });
  }
  async function handleVisitAction(action) {
    if (!token) return;

    setActionLoading(true);
    setError("");

    try {
        const response = await fetch(
        `/api/public/visitor-card/${encodeURIComponent(token)}/${action}`,
        {
            method: "POST",
            headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            },
        }
        );

        const data = await response.json();

        if (!response.ok) {
        throw new Error(
            data.message || `Visitor ${action} failed.`
        );
        }

        setVisitStatus(data.data?.visit?.status || null);

        if (data.data?.card_status) {
        setCard((prev) => ({
            ...prev,
            status: data.data.card_status,
        }));
        }

        if (action === "check-out") {
        setSuccess(false);
        }
    } catch (err) {
        setError(
        err.message || `Visitor ${action} failed.`
        );
    } finally {
        setActionLoading(false);
    }
    }
  if (loading) {
    return (
      <PublicPage>
        <div className="public-visitor-state">
          <div className="public-visitor-spinner" />
          <p>Verifying visitor card...</p>
        </div>
      </PublicPage>
    );
  }

  if (error && !card) {
    return (
      <PublicPage>
        <div className="card-panel public-visitor-card">
          <div className="public-visitor-icon public-visitor-icon-danger">
            !
          </div>

          <h1>Visitor Card Unavailable</h1>

          <p className="public-visitor-message">{error}</p>

          <p className="public-visitor-help">
            Please ask the reception or security desk for assistance.
          </p>
        </div>
      </PublicPage>
    );
  }

  if (success) {
    const currentStatus =
        visitStatus ||
        registrationData?.visit?.status ||
        "Expected";

    return (
        <PublicPage>
        <div className="card-panel public-visitor-card">
            <div
            className={
                currentStatus === "Checked Out"
                ? "public-visitor-icon public-visitor-icon-success"
                : "public-visitor-icon public-visitor-icon-success"
            }
            >
            {currentStatus === "Checked Out" ? "✓" : "✓"}
            </div>

            <h1>
            {currentStatus === "Expected"
                ? "Registration Successful"
                : currentStatus === "Inside"
                ? "Visitor Checked In"
                : "Visitor Checked Out"}
            </h1>

            <p className="public-visitor-message">
            {currentStatus === "Expected" &&
                "Your visitor information has been submitted successfully."}

            {currentStatus === "Inside" &&
                "You have been checked in successfully. You are now inside the facility."}

            {currentStatus === "Checked Out" &&
                "You have been checked out successfully. Thank you for visiting."}
            </p>

            <div className="public-visitor-confirmation">
            <div>
                <span>Visitor Card</span>
                <strong>
                {registrationData?.card_code ||
                    card?.card_code}
                </strong>
            </div>

            <div>
                <span>Status</span>
                <strong>{currentStatus}</strong>
            </div>
            </div>

            {error && (
            <div className="public-visitor-error">
                {error}
            </div>
            )}

            {currentStatus === "Expected" && (
            <>
                <p className="public-visitor-help">
                Please proceed to the reception or security desk
                for your visitor check-in.
                </p>

                <button
                type="button"
                className="btn btn-primary public-visitor-submit"
                disabled={actionLoading}
                onClick={() =>
                    handleVisitAction("check-in")
                }
                >
                {actionLoading
                    ? "Checking In..."
                    : "Check In Visitor"}
                </button>
            </>
            )}

            {currentStatus === "Inside" && (
            <>
                <p className="public-visitor-help">
                You are currently checked in.
                Please check out when you leave the facility.
                </p>

                <button
                type="button"
                className="btn btn-danger public-visitor-submit"
                disabled={actionLoading}
                onClick={() =>
                    handleVisitAction("check-out")
                }
                >
                {actionLoading
                    ? "Checking Out..."
                    : "Check Out Visitor"}
                </button>
            </>
            )}

            {currentStatus === "Checked Out" && (
            <p className="public-visitor-help">
                Visitor card{" "}
                <strong>
                {registrationData?.card_code ||
                    card?.card_code}
                </strong>{" "}
                is now available for reuse.
            </p>
            )}
        </div>
        </PublicPage>
    );
    }

  return (
    <PublicPage>
      <div className="page-header public-visitor-header">
        <h1>Visitor Registration</h1>
        <p>
          Please provide your information before proceeding to the reception
          desk.
        </p>
      </div>

      <div className="card-panel public-visitor-card">
        <div className="public-visitor-card-header">
          <div>
            <h2>Visitor Information</h2>
            <p>
              Visitor Card: <strong>{card?.card_code}</strong>
            </p>
          </div>

          <span className="public-visitor-status">
            Available
          </span>
        </div>

        {error && (
          <div className="public-visitor-error">
            {error}
          </div>
        )}

        <form className="core-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publicFirstName">First Name</label>
              <input
                id="publicFirstName"
                type="text"
                placeholder="First name..."
                required
                value={form.first_name}
                onChange={(e) =>
                  updateField("first_name", e.target.value)
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicLastName">Last Name</label>
              <input
                id="publicLastName"
                type="text"
                placeholder="Last name..."
                required
                value={form.last_name}
                onChange={(e) =>
                  updateField("last_name", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publicContact">Contact Number</label>
              <input
                id="publicContact"
                type="tel"
                placeholder="09XX-XXX-XXXX"
                required
                value={form.contact}
                onChange={(e) =>
                  updateField("contact", e.target.value)
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicEmail">Email</label>
              <input
                id="publicEmail"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={(e) =>
                  updateField("email", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publicCompany">
                Company (optional)
              </label>

              <input
                id="publicCompany"
                type="text"
                placeholder="Company or organization..."
                value={form.company}
                onChange={(e) =>
                  updateField("company", e.target.value)
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicType">Visitor Type</label>

              <select
                id="publicType"
                value={form.type}
                onChange={(e) =>
                  updateField("type", e.target.value)
                }
              >
                {VISITOR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="publicPurpose">
              Purpose of Visit
            </label>

            <input
              id="publicPurpose"
              type="text"
              placeholder="e.g. Interview, Meeting, Inspection..."
              required
              value={form.purpose}
              onChange={(e) =>
                updateField("purpose", e.target.value)
              }
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publicEmployee">
                Employee to Visit
              </label>

              <input
                id="publicEmployee"
                type="text"
                placeholder="Employee name..."
                value={form.employee_to_visit}
                onChange={(e) =>
                  updateField(
                    "employee_to_visit",
                    e.target.value
                  )
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicDepartment">
                Department
              </label>

              <select
                id="publicDepartment"
                value={form.department}
                onChange={(e) =>
                  updateField("department", e.target.value)
                }
              >
                <option value="">Select Department</option>

                {DEPARTMENTS.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publicDate">Date</label>

              <input
                id="publicDate"
                type="date"
                required
                value={form.date}
                onChange={(e) =>
                  updateField("date", e.target.value)
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicStartTime">
                Start Time
              </label>

              <input
                id="publicStartTime"
                type="time"
                required
                value={form.start_time}
                onChange={(e) =>
                  updateField("start_time", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="publicEndTime">
              End Time (optional)
            </label>

            <input
              id="publicEndTime"
              type="time"
              value={form.end_time}
              onChange={(e) =>
                updateField("end_time", e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="publicIdPresented">
              ID Presented
            </label>

            <select
              id="publicIdPresented"
              value={form.id_presented}
              onChange={(e) =>
                updateField("id_presented", e.target.value)
              }
            >
              <option value="">Select ID Type</option>

              {ID_TYPES.map((idType) => (
                <option key={idType} value={idType}>
                  {idType}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="publicRemarks">
              Remarks (optional)
            </label>

            <textarea
              id="publicRemarks"
              rows="3"
              placeholder="Additional information..."
              value={form.remarks}
              onChange={(e) =>
                updateField("remarks", e.target.value)
              }
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary public-visitor-submit"
            disabled={submitting}
          >
            {submitting
              ? "Submitting..."
              : "Submit Registration"}
          </button>
        </form>
      </div>
    </PublicPage>
  );
}

function PublicPage({ children }) {
  return (
    <div className="public-visitor-page">
      <div className="public-visitor-brand">
        <div className="public-visitor-brand-icon">
          V
        </div>

        <div>
          <strong>ISMERS</strong>
          <span>Visitor Management System</span>
        </div>
      </div>

      <main className="public-visitor-content">
        {children}
      </main>

      <footer className="public-visitor-footer">
        Visitor Management System
      </footer>
    </div>
  );
}
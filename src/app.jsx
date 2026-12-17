import React, { useState, useEffect } from "react";
import "./app.css";
import Login2 from "./login.jsx";
import BrandLogo from "./brandlogo.jsx";

import { 
  getCertificates, 
  addCertificate, 
  deleteCertificate,
  getCertificateById,
  updateCertificate,
  generateSerial,   // 👈 NEW
  QR_CODE_BASE_URL
} from "./api/api.js";

import QRCode from "qrcode";
import { verifyCertificate, getCertificateData } from "./api/api.js";


//again push 
// 🔹 Error Boundary to catch crashes
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught an error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "50px", textAlign: "center" }}>
          <h2>Something went wrong 😢</h2>
          <pre>{this.state.error?.message}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
const [isLoggedIn, setIsLoggedIn] = useState(false);
const [authLoading, setAuthLoading] = useState(true);
  const [verifyMessage, setVerifyMessage] = useState("");
const [verifying, setVerifying] = useState(false);

  const [certificates, setCertificates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [formData, setFormData] = useState({
  name: "",
  courseType: "",
  joiningDate: "",
  completedDate: "",
  validDate: "",
  totalMark: "",
  certificateSerial: "",

});
useEffect(() => {
  const token = localStorage.getItem("authToken");
  if (token) {
    setIsLoggedIn(true);
  }
  setAuthLoading(false); // 👈 IMPORTANT
}, []);

  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateData, setUpdateData] = useState(formData);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  let timer;

  const formatDateForInput = (date) => {
  if (!date) return "";
  return date.split("T")[0]; // YYYY-MM-DD
};

  // 🔽 Filters
  const [typeFilter, setTypeFilter] = useState("all");
  const [validityFilter, setValidityFilter] = useState("all");
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showValidityDropdown, setShowValidityDropdown] = useState(false);

  const toggleTypeDropdown = () => {
    setShowTypeDropdown(!showTypeDropdown);
    setShowValidityDropdown(false);
  };

  const toggleValidityDropdown = () => {
    setShowValidityDropdown(!showValidityDropdown);
    setShowTypeDropdown(false);
  };

  // 🔹 Load certificates on mount
  useEffect(() => {
    if(!isLoggedIn) return;

  const load = async () => {
    try {
      const data = await getCertificates();
      const mapped = (data.data || []).map(cert => ({
        ...cert,
        _id: cert._id || cert.id || Date.now().toString(), // ensures key exists
        serialNumber: cert.certificateSerial || "N/A", // fix N/A problem
      }));
      setCertificates(mapped);
    } catch (err) {
      console.error(err);
      setError("Failed to load certificates");
    }
  };
  load();
}, [isLoggedIn]);

useEffect(() => {
  if (error) {
    const t = setTimeout(() => setError(""), 3500);
    return () => clearTimeout(t);
  }
}, [error]);


useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const serial = params.get("serial");

  if (serial) {
    autoVerify(serial);
  }
}, []);


const autoVerify = async (serial) => {
  try {
    setVerifying(true);

    const data = await getCertificateData(serial);

    setFormData(prev => ({
      ...prev,
      certificateSerial: data.certificateSerial,
      name: data.name,
      courseType: data.courseType,
    }));

    await verifyCertificate(
      data.certificateSerial,
      data.name,
      data.courseType
    );

    setVerifyMessage("✅ Certificate Verified Successfully");
  } catch {
    setVerifyMessage("❌ Invalid Certificate");
  } finally {
    setVerifying(false);
  }
};


  // 🔹 Search handler
  const handleSearch = (value) => {
    setSearchTerm(value);
    setError("");
    if (timer) clearTimeout(timer);
    setLoading(true);
    timer = setTimeout(() => {
      if (!navigator.onLine) {
        setError("Network Problem... Please check internet.");
      }
      setLoading(false);
    }, 500);
  };


  const handleLogout = () => {
  localStorage.removeItem("authToken");
  setIsLoggedIn(false);
};


  // const handleView = async (id) => {
  //   try {
  //     const data = await getCertificateById(id);
  //     const cert = data.certificate;

  //     const qrUrl = `http://localhost:5173/user?serial=${cert.certificateSerial}`;

  //     const qrImage = await QRCode.toDataURL(qrUrl);

  //     setViewData({ ...cert, qrCode: qrImage });
  //   } catch {
  //     setError("Failed to fetch certificate details");
  //   }
  // };

  // 🔹 View certificate
  const handleView = async (id) => {
    setLoading(true);
    setError("");
    try {
      const response = await getCertificateById(id);
      console.log("View Certificate Response:", response);
      // const cert = response.data || response || {};
      const cert = response.certificate;

      console.log("Certificate Data for Viewing:", cert);

      const mappedCert = {
        ...cert,
        serialNumber: cert.certificateSerial || cert.serialNumber || "N/A",
        statusMessage: cert.statusMessage || "",
      };

      // const qrUrl = `${QR_CODE_BASE_URL}/user/serial/${mappedCert.serialNumber}`;
      const qrUrl = `${QR_CODE_BASE_URL}/user?serial=${mappedCert.certificateSerial}`;


      const qrImage = await QRCode.toDataURL(qrUrl);

      setViewData({ ...mappedCert, qrCode: qrImage });
    } catch (err) {
      console.error(err);
      setError("Failed to fetch certificate details");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Add certificate (fully safe)
  const handleAddCertificate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await addCertificate({
        name: formData.name,
        courseType: formData.courseType,
        joiningDate: formData.joiningDate,
        completedDate: formData.completedDate,
        validDate: formData.validDate,
        totalMark: formData.totalMark,
        certificateSerial: formData.certificateSerial,
      });

      // The API returns the saved certificate (with its real _id and
      // status), so View, Edit and Delete work without a reload.
      const newCert = response.certificate;
      if (!newCert?._id) {
        throw new Error("Certificate saved, but the reply was incomplete. Please reload.");
      }

      setCertificates([...certificates, newCert]);

      setFormData({
        name: "",
        courseType: "",
        joiningDate: "",
        completedDate: "",
        validDate: "",
        totalMark: "",
        certificateSerial: "",
      });

      setShowForm(false);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to add certificate");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delete certificate
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?")) return;
    try {
      await deleteCertificate(id);
      setCertificates(certificates.filter((cert) => cert._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete certificate");
    }
  };

  // 🔹 Edit certificate
 const handleEdit = (cert) => {
  setUpdateData({
    ...cert,
    joiningDate: formatDateForInput(cert.joiningDate),
    completedDate: formatDateForInput(cert.completedDate),
    validDate: formatDateForInput(cert.validDate),
    serialNumber: cert.serialNumber || cert.certificateSerial || "",
  });
  setShowUpdateForm(true);
};


  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateData({ ...updateData, [name]: value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const updatedCertPayload = {
        name: updateData.name,
        courseType: updateData.courseType,
        joiningDate: updateData.joiningDate,
        completedDate: updateData.completedDate,
        validDate: updateData.validDate,
        totalMark: updateData.totalMark,
        certificateSerial: updateData.serialNumber,
      };

      const data = await updateCertificate(updateData._id, updatedCertPayload);
      // data.data is only a message string; the saved record (with its
      // new status) is in data.certificate.
      const updatedCert = data.certificate || updatedCertPayload;

      setCertificates(
        certificates.map((cert) =>
          cert._id === updateData._id ? { ...cert, ...updatedCert } : cert
        )
      );

      setShowUpdateForm(false);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to update certificate");
    } finally {
      setLoading(false);
    }
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const formatDate = (dateString) => {
  if (!dateString) return "";
  return dateString.split("T")[0];
};

  // Save the QR code shown in the view modal (a PNG data URL) as a file.
  const handleDownloadQR = (cert) => {
    if (!cert?.qrCode) return;
    const link = document.createElement("a");
    link.href = cert.qrCode;
    link.download = `certificate-${cert.serialNumber || "qr"}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // 🔹 Filtered certificates
  const filteredCertificates = certificates.filter((c) => {
    const matchSearch =
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.certificateSerial?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchType =
      typeFilter === "all" || c.courseType?.toLowerCase() === typeFilter.toLowerCase();

    // status ("valid" / "expired") comes from the API, which applies one
    // UTC rule everywhere; no local-time date maths here.
    if (validityFilter === "valid") return matchSearch && matchType && c.status === "valid";
    if (validityFilter === "expired") return matchSearch && matchType && c.status === "expired";

    return matchSearch && matchType;
  });

  return (
    <ErrorBoundary>
    {authLoading ? (
  <div className="loading">🔄 Checking session...</div>
) : !isLoggedIn ? (
  <Login2 onLogin={() => setIsLoggedIn(true)} />
) : (
        <>
          {/* Navbar & Filters */}
         <header className="header">
  <div className="logo-box">
    <BrandLogo className="logo" />
  </div>

  {/* Center Filters */}
  <div className="nav-actions-row">
    <div className="dropdown-wrapper">
      <button className="filter-btn" onClick={toggleTypeDropdown}>
        Select Type ▾
      </button>
      {showTypeDropdown && (
        <div className="dropdown-menu">
          <p onClick={() => { setTypeFilter("inspection"); setShowTypeDropdown(false); }}>
            Inspection
          </p>
          <p onClick={() => { setTypeFilter("training"); setShowTypeDropdown(false); }}>
            Training
          </p>
        </div>
      )}
    </div>

    <div className="dropdown-wrapper">
      <button className="filter-btn" onClick={toggleValidityDropdown}>
        Validity ▾
      </button>
      {showValidityDropdown && (
        <div className="dropdown-menu">
          <p onClick={() => { setValidityFilter("valid"); setShowValidityDropdown(false); }}>
            Valid Certificate
          </p>
          <p onClick={() => { setValidityFilter("expired"); setShowValidityDropdown(false); }}>
            Expired Certificate
          </p>
          <p onClick={() => { setValidityFilter("all"); setShowValidityDropdown(false); }}>
            Show All
          </p>
        </div>
      )}
    </div>
  </div>

  {/* Right Logout */}
  <div className="logout-box">
    <button className="logout-btn" onClick={handleLogout}>
      Logout
    </button>
  </div>
</header>


          {loading && <div className="loading">🔄 Processing...</div>}
         {error && <div className="error-toast">❌ {error}</div>}
          {/* Top control row */}
          <div className="top-control-row">
           <button
  className="add-btn"
  onClick={async () => {
    setShowForm(true); // form pehle open
    try {
      const data = await generateSerial();
      console.log("Generated Serial:", data);
      setFormData(prev => ({
        ...prev,
        certificateSerial: data.certificateSerial
      }));
    } catch {
      setError("serial was not generated");
    }
  }}
>
  + Add New Certificate
</button>



            <input
              type="text"
              placeholder="Search by Name or Serial..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {verifying && <p>🔄 Verifying...</p>}
{verifyMessage && <p>{verifyMessage}</p>}

          {/* Certificates Table */}
          <div className="certificate-container">
            <h1 className="page-title">CERTIFICATE</h1>
            <div className="table-container">
              <table className="certificate-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Joining</th>
                    <th>Completed</th>
                    <th>Valid Date</th>
                    <th>Total Mark</th>
                    <th>Serial</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCertificates.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-msg">
                        No Certificates Found
                      </td>
                    </tr>
                  ) : (
                    filteredCertificates.map((cert, index) => (
                      <tr key={index}>
                        <td>{cert.name}</td>
                        <td>{cert.courseType}</td>
                        <td>{formatDate(cert.joiningDate)}</td>
<td>{formatDate(cert.completedDate)}</td>
<td>{formatDate(cert.validDate)}</td>
                        <td>{cert.totalMark}</td>
                        <td>{cert.certificateSerial}</td>
                        <td className="actions-cell">
                          <button className="action-btn view" onClick={() => handleView(cert._id)}>
                            View
                          </button>
                          <button className="action-btn edit" onClick={() => handleEdit(cert)}>
                            Edit
                          </button>
                          <button className="action-btn delete" onClick={() => handleDelete(cert._id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Certificate Modal */}
          {showForm && (
            <div className="modal-overlay">
              <div className="modal-box">
                <h2 className="modal-title">Add New Certificate</h2>
                <form onSubmit={handleAddCertificate} className="modal-form">
                  <label>Name</label>
                  <input name="name" value={formData.name} onChange={handleInputChange} required />
                  <label>Course Type</label>
<select
  name="courseType"
  value={formData.courseType}
  onChange={handleInputChange}
  required
>
  <option value="">Select Course Type</option>
  <option value="inspection">Inspection</option>
  <option value="training">Training</option>
</select>

                  <label>Joining Date</label>
                  <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleInputChange} required />
                  <label>Completed Date</label>
                  <input type="date" name="completedDate" value={formData.completedDate} onChange={handleInputChange} required />
                  <label>Valid Date</label>
                  <input type="date" name="validDate" value={formData.validDate} onChange={handleInputChange} required />
                  <label>Total Mark</label>
                  <input name="totalMark" value={formData.totalMark} onChange={handleInputChange} required />
                  <label>Certificate Serial Number</label>
<input
  name="certificateSerial"
  value={formData.certificateSerial}
  // readOnly
  onChange={handleInputChange} required
/>


                 {/* ✅ Updated Buttons */}
        <div className="modal-footer split">
          <button type="submit" className="btn-update" disabled={loading}>
            {loading ? "Adding..." : "Submit"}
          </button>

          <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
)}

          {/* View Certificate Modal */}
          {/* {viewData && (
            <div className="modal-overlay">
              <div className="modal-box view-modal">
                <h2 className="modal-title">Certificate Details</h2>

                <div className="certificate-details">
                  <p>
                    This is to certify that <strong>{viewData.name}</strong> has successfully completed the <strong>{viewData.courseType}</strong>.
                    This certificate recognizes their dedication, commitment, and outstanding achievement.
                  </p>

                  <p>Joining Date: {viewData.joiningDate}</p>
                  <p>Completed Date: {viewData.completedDate}</p>
                  <p>Valid Date: {viewData.validDate}</p>
                  <p>Total Mark: {viewData.totalMark}</p>
                  <p>Course: {viewData.courseType}</p>
                  <p>Certificate Serial Number: {viewData.certificateSerial}</p>
                </div>

                {viewData.qrCode && (
                  <div style={{ textAlign: "center", marginTop: "20px" }}>
                    <p><strong>Scan to Verify Certificate</strong></p>
                    <img src={viewData.qrCode} alt="Certificate QR Code" style={{ width: "150px" }} />
                  </div>
                )}

                <div className="form-buttons center">
                  <button className="close-btn" onClick={() => setViewData(null)}>
                    ✕ Close
                  </button>
                </div>
              </div>
            </div>
          )} */}

          {viewData && (
  <div className="modal-overlay">
    <div className="modal-box view-modal">
      <h2 className="modal-title">View Certificate</h2>
        
      {/* ✅ Status Message */}
      {viewData.statusMessage && (
        <p className="status-message">
          ✅ {viewData.statusMessage}
        </p>
      )}
      
      {/* Certificate Message */}
      <p className="certificate-message">
        This is to certify that <strong>{viewData.name}</strong> has successfully
        completed the <strong>{viewData.courseType}</strong> course. During the
        program, they demonstrated commendable performance and exhibited
        expertise in their respective skill areas. This certificate is awarded
        in recognition of their dedication, commitment, and outstanding
        achievement.
      </p>

      {/* Details */}
      <div className="modal-content">
  <p><strong>Name:</strong> {viewData.name}</p>
  <p><strong>Course Type:</strong> {viewData.courseType}</p>
  <p>Joining Date: {formatDate(viewData.joiningDate)}</p>
<p>Completed Date: {formatDate(viewData.completedDate)}</p>
<p>Valid Date: {formatDate(viewData.validDate)}</p>
  <p><strong>Total Mark:</strong> {viewData.totalMark}</p>
  <p><strong>Serial Number:</strong> {viewData.serialNumber}</p>
</div>



      {/* QR Code Center */}
      {viewData.qrCode && (
        <div className="qr-center">
          <img src={viewData.qrCode} alt="QR Code" />
        </div>
      )}

      {/* Close Button */}
 <div className="form-buttons center" style={{ gap: "15px", marginBottom: "15px" }}>
  <button className="btn-download-qr" onClick={() => handleDownloadQR(viewData)}>
    Download QR 
  </button>
</div>

<div className="form-buttons center">
  <button className="close-btn" onClick={() => setViewData(null)}>
    ✕ Close
  </button>
</div>



    </div>
  </div>
)}


{/* Update Certificate Modal */}
{showUpdateForm && (
  <div className="modal-overlay">
    <div className="modal-box">
      <h2 className="modal-title">Edit Certificate</h2>
      <form onSubmit={handleUpdateSubmit} className="modal-form">
        <label>Name</label>
        <input name="name" value={updateData.name} onChange={handleUpdateChange} required />
        
        <label>Course Type</label>
        <select name="courseType" value={updateData.courseType} onChange={handleUpdateChange} required>
          <option value="">Select Course Type</option>
          <option value="inspection">Inspection</option>
          <option value="training">Training</option>
        </select>
        
        <label>Joining Date</label>
        <input type="date" name="joiningDate" value={updateData.joiningDate} onChange={handleUpdateChange} required />
        
        <label>Completed Date</label>
        <input type="date" name="completedDate" value={updateData.completedDate} onChange={handleUpdateChange} required />
        
        <label>Valid Date</label>
        <input type="date" name="validDate" value={updateData.validDate} onChange={handleUpdateChange} required />
        
        <label>Total Mark</label>
        <input name="totalMark" value={updateData.totalMark} onChange={handleUpdateChange} required />
        
        <label>Certificate Serial Number</label>
        <input name="serialNumber" value={updateData.serialNumber} onChange={handleUpdateChange} required />
        
     <div className="modal-footer split">
  <button type="submit" className="btn-update">
    Update
  </button>

  <button
    type="button"
    className="btn-cancel"
    onClick={() => setShowUpdateForm(false)}
  >
    Cancel
  </button>
</div>

      </form>
    </div>
  </div>
)}


          {/* Update & View modals remain the same */}
          {/* You can copy your existing View & Update modal code, with safety checks for fields */}
        </>
      )}
    </ErrorBoundary>
  );
}


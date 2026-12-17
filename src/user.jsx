// USER.jsx
import { useState, useEffect } from 'react';
import './user.css';
import BrandLogo from './brandlogo.jsx';
import { verifyCertificate } from './api/api';
import { getCertificateData } from './api/api';


export default function User() {
  const [type, setType] = useState('Inspection');
  const [person, setPerson] = useState('');
  const [certificateNo, setCertificateNo] = useState('');
  const [result, setResult] = useState(null); // NEW


 const handleVerify = async (e) => {
  e.preventDefault();

  // ❌ Others backend me supported nahi
  if (type === "Others") {
    setResult({ error: "❌ Invalid verification type" });
    return;
  }

  try {
    const response = await verifyCertificate(
      certificateNo.trim(),
      person.trim(),
      type.toLowerCase()   // inspection | training
    );

    setResult(response.certificate);
  } catch {
    setResult({ error: "❌ Invalid Certificate" });
  }
};



const handleAutofill = async (serial) => {
  try {
    const data = await getCertificateData(serial);

    // 1️⃣ Autofill
    setPerson(data.name);
    setCertificateNo(data.certificateSerial);

    const normalizedType =
      data.courseType.charAt(0).toUpperCase() + data.courseType.slice(1);
    setType(normalizedType);

    // 2️⃣ AUTO VERIFY (🔥 MISSING PART)
    const response = await verifyCertificate(
      data.certificateSerial,
      data.name,
      data.courseType
    );

    setResult(response.certificate);

  } catch {
    setResult({ error: "❌ Invalid Certificate" });
  }
};


 useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const serial = params.get("serial");

  if (serial) {
    handleAutofill(serial);
  }
}, []);


  return (
    <div className="page-wrapper">

      {/* Header */}
      <div className="header-row">
        <h1 className="inline-title"><BrandLogo /></h1>
      </div>

      <h2 className="verify-title">Certificate Verification</h2>
      <p className="subtitle">Verify your report with ease</p>

      <div className="verify-card">
        <h3 className="select-heading">Select Verification Type</h3>

        <div className="tabs">
          {['Inspection', 'Training', 'Others'].map((item) => (
            <button
              key={item}
              className={type === item ? 'tab active' : 'tab'}
              onClick={() => setType(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <form className="form" onSubmit={handleVerify}>
          {type === 'Inspection' && (
            <>

            <label>Person Name</label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                required
         />
              <label>Inspection Certificate Serial No</label>
              <input
                type="text"
                placeholder="e.g. 476328"
                value={certificateNo}
                onChange={(e) => setCertificateNo(e.target.value)}
                required
              />

            </>
          )}

          {type === 'Training' && (
            <>
              <label>Person Name</label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                required
              />

              <label>Training Certificate Serial No</label>
              <input
                type="text"
                placeholder="e.g. 476328"
                value={certificateNo}
                onChange={(e) => setCertificateNo(e.target.value)}
                required
              />
            </>
          )}

          {type === 'Others' && (
            <>
              <label>Reference No</label>
              <input
                type="text"
                placeholder="Enter reference number"
                required
              />
            </>
          )}

          <button className="verify-btn">Verify Certificate</button>
        </form>

        {result?.error && (
  <div className="expired-box">{result.error}</div>
)}

{result && !result.error && (
  <div className={result.status === "expired" ? "expired-box" : "valid-box"}>
    <h3>{result.statusMessage}</h3>
    <p><b>Name:</b> {result.name}</p>
  </div>
)}


      </div>

      <p className="footer">CertVerify · Certificate verification</p>
    </div>
  );
}










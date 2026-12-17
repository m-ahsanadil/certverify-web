
// Set these in .env (see .env.example). The fallbacks fit local development.
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
export const QR_CODE_BASE_URL = import.meta.env.VITE_APP_URL || window.location.origin;

export const loginUser = async ({ email, password }) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  // 👇 IMPORTANT CHECK
  const text = await response.text();

  // Agar HTML aayi ho
  if (text.startsWith("<")) {
    throw new Error("API endpoint not found or server error");
  }

  const data = JSON.parse(text);

  if (!response.ok) {
    throw new Error(data.message || data.data || "Login failed");
  }

  return data;
};
export const addCertificate = async ({
  name,
  courseType,
  joiningDate,
  completedDate,
  validDate,
  totalMark,
  certificateSerial,
}) => {

  const token = localStorage.getItem("authToken");

  const response = await fetch(`${BASE_URL}/certificate/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, // 🔥 IMPORTANT
    },
    body: JSON.stringify({
      name,
      courseType,
      joiningDate,
      completedDate,
      validDate,
      totalMark,
      certificateSerial,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.data || "Failed to add certificate");
  }

  return data;
};



export const getCertificates = async () => {
  // token localStorage se fetch karo
  const token = localStorage.getItem("authToken");

  const res = await fetch(`${BASE_URL}/certificate/view/list`, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}` // <-- yahi important hai
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch certificates");
  }

  return res.json();
};

// 🔹 Delete a certificate by ID
export const deleteCertificate = async (id) => {
  const token = localStorage.getItem("authToken");

  const res = await fetch(`${BASE_URL}/certificate/delete/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });


  if (!res.ok) {
    throw new Error("Failed to delete certificate");
  }

  return res.json();
};


export const getCertificateById = async (id) => {
  const token = localStorage.getItem("authToken"); // JWT token
  const res = await fetch(`${BASE_URL}/certificate/view/${id}`, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch certificate");
  return res.json();
};

export const updateCertificate = async (id, updatedData) => {
  const token = localStorage.getItem("authToken"); // JWT token

  // safety check (optional but recommended)
  if (!updatedData.certificateSerial) {
    throw new Error("Certificate serial number is required");
  }

  const res = await fetch(`${BASE_URL}/certificate/update/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...updatedData,              // baqi fields
      certificateSerial: updatedData.certificateSerial, // 👈 manual serial
    }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || error.data || "Failed to update certificate");
  }

  return res.json();
};


export const verifyCertificate = async (serial, name, courseType) => {
  // ✅ courseType ko query me bhej rahe hain
  const res = await fetch(
    `${BASE_URL}/certificate/verify/${encodeURIComponent(serial)}?name=${encodeURIComponent(
      name
    )}&courseType=${encodeURIComponent(courseType)}`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Invalid Certificate");
  }

  return data;
};


export async function getCertificateData(serial) {
  const res = await fetch(
    `${BASE_URL}/certificate/autofill/${encodeURIComponent(serial)}`
  );

  const data = await res.json();

  if (!data.success) {
    throw new Error("Certificate not found");
  }

  return data.data;
}


export const generateSerial = async () => {
  // The serial generator is an admin-only route.
  const token = localStorage.getItem("authToken");

  const res = await fetch(
    `${BASE_URL}/certificate/generate-serial?_=${Date.now()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error("Generate serial failed");
  }

  return await res.json();
};








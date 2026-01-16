import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Careers() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // change this if you want more rows per page

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        const res = await axios.get("https://api.nakshatranamahacreations.in/api/careers");
        setApplications(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch careers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCareers();
  }, []);

  // pagination calculations
  const totalPages = Math.ceil(applications.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentApplications = applications.slice(indexOfFirst, indexOfLast);

  return (
    <div style={{ marginLeft: "260px", padding: "20px", fontFamily: "Arial" }}>
      <h2 style={{ marginBottom: "20px" }}>Career Applications</h2>
      {loading ? (
        <p>Loading...</p>
      ) : applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "#fff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <thead>
              <tr style={{ background: "#3498db", color: "#fff" }}>
                <th style={th}>Name</th>
                <th style={th}>Email</th>
                <th style={th}>Phone</th>
                <th style={th}>Location</th>
                <th style={th}>Position</th>
                <th style={th}>Current CTC</th>
                <th style={th}>Expected CTC</th>
                <th style={th}>Resume</th>
                <th style={th}>Applied At</th>
              </tr>
            </thead>
            <tbody>
              {currentApplications.map((app) => (
                <tr key={app._id} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={td}>{app.name}</td>
                  <td style={td}>{app.email}</td>
                  <td style={td}>{app.phoneNumber}</td>
                  <td style={td}>{app.location}</td>
                  <td style={td}>{app.positionAppliedFor}</td>
                  <td style={td}>{app.currentCTC}</td>
                  <td style={td}>{app.expectedCTC}</td>
                  <td style={td}>
                    {app.resume ? (
                      <a
                        href={`http://localhost:7000/uploads/resumes/${app.resume}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "#3498db", textDecoration: "underline" }}
                      >
                        Download
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td style={td}>
                    {new Date(app.appliedAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={buttonStyle}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                style={{
                  ...buttonStyle,
                  background: currentPage === i + 1 ? "#3498db" : "#ecf0f1",
                  color: currentPage === i + 1 ? "#fff" : "#2c3e50",
                }}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              style={buttonStyle}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const th = {
  padding: "10px",
  textAlign: "left",
  border: "1px solid #ddd",
};

const td = {
  padding: "8px",
  border: "1px solid #ddd",
};

const buttonStyle = {
  padding: "6px 12px",
  border: "1px solid #3498db",
  borderRadius: "4px",
  cursor: "pointer",
  background: "#ecf0f1",
  color: "#2c3e50",
  fontWeight: "500",
};

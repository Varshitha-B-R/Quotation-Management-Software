import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import MainLayout from "../components/MainLayout";
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Button, Grid } from 'antd';
import Sidebar from "../components/Sidebar";

const BASE_URL = "http://127.0.0.1:8000";
const { useBreakpoint } = Grid;

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  const userId = localStorage.getItem("user_id");

  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  // ================= FETCH =================
  const fetchNotifications = () => {
    if (!userId) return;

    fetch(`${BASE_URL}/api/v1/notifications/${userId}`)
      .then(res => res.json())
      .then(data => setNotifications(Array.isArray(data) ? data : []))
      .catch(() => setNotifications([]));
  };

  useEffect(() => {
    fetchNotifications();
  }, [userId]);

  // ================= BADGE COUNT =================
  const unreadCount = notifications.filter(n => !n.is_read).length;

  // ================= MARK AS READ =================
  const markAsRead = async (id) => {
    try {
      await fetch(`${BASE_URL}/api/v1/notifications/${id}/read`, {
        method: "PUT",
      });

      setNotifications(prev =>
        prev.map(n =>
          n.id === id ? { ...n, is_read: true } : n
        )
      );
    } catch {
      console.error("Failed to mark as read");
    }
  };

  // ================= VIEW FILE =================
  const handleView = (notif) => {
    if (!notif.quote || !notif.quote.file_path) {
      alert("No file available");
      return;
    }

    setSelectedFile(notif.quote.file_path);

    if (!notif.is_read) {
      markAsRead(notif.id);
    }
  };

  // ================= DOWNLOAD =================
  const handleDownload = () => {
    if (!selectedFile) return;
    window.open(`${BASE_URL}${selectedFile}`, "_blank");
  };

  // ================= ACCEPT / REJECT =================
  const handleDecision = async (notif, type) => {
    if (!notif.quote?.id) {
      alert("Quote ID missing");
      return;
    }

    try {
      setLoadingId(notif.id);

      const res = await fetch(
        `${BASE_URL}/api/v1/quote/${notif.quote.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            status: type,
          }),
        }
      );

      if (!res.ok) {
        alert("Failed to update status");
        return;
      }

      fetchNotifications(); // refresh UI

    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <MainLayout>
      <div className="layout">

        {/* SIDEBAR */}
        <Sidebar />

        {/* MAIN CONTENT */}
        <div className="page">

          {/* HEADER */}
          <div className="header">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/buyer')}
              size={isMobile ? 'small' : 'default'}
            >
              {isMobile ? '←' : 'Back'}
            </Button>

            <h1>Notifications</h1>

            <div className="bell">
              <FaBell />
              {unreadCount > 0 && (
                <span className="badge">{unreadCount}</span>
              )}
            </div>
          </div>

          {/* LIST */}
          <div className="content">
            {notifications.length === 0 ? (
              <div className="empty-state">
                🔔 No notifications yet
              </div>
            ) : (
              notifications.map(n => {
                const status = (n.quote?.status || "").toLowerCase().trim();

                return (
                  <div
                    key={n.id}
                    className={`notification-card ${
  n.quote?.status === "accepted"
    ? "accepted"
    : n.quote?.status === "rejected"
    ? "rejected"
    : n.is_read
    ? "read"
    : "unread"
}`}
                  >
                    <div className="left">
                      <FaBell className="icon" />
                      <div>
                        <h3>{n.is_read ? "Quotation" : "New Quotation"}</h3>
                        <p>{n.message}</p>
                        <small>RFQ ID: {n.rfq_id}</small>
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <button
                        className="view-btn"
                        onClick={() => handleView(n)}
                      >
                        View Quotation
                      </button>

                      {/* TICK BUTTON */}
                      <button
                        className="tick-btn"
                        onClick={() => handleDecision(n, "accepted")}
                        // disabled={status === "accepted" || status === "rejected" || loadingId === n.id}
                      >
                        ✓
                      </button>

                      {/* WRONG BUTTON */}
                      <button
                        className="cross-btn"
                        onClick={() => handleDecision(n, "rejected")}
                        // disabled={status === "accepted" || status === "rejected" || loadingId === n.id}
                      >
                        ✕
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>

      {/* MODAL */}
      {selectedFile && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Quotation File</h2>

            <div className="pdf-container">
              <iframe
                src={`${BASE_URL}${selectedFile}`}
                title="Quotation PDF"
              />
            </div>

            <div className="modal-actions">
              <button className="download-btn" onClick={handleDownload}>
                Download
              </button>

              <button
                className="close-btn"
                onClick={() => setSelectedFile(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STYLES ================= */}
      <style>{`
        .layout { display: flex; }

        .page {
          flex: 1;
          margin-left: 250px;
          padding: 20px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          border-radius: 8px;
        }

        .bell { position: relative; font-size: 22px; }

        .badge {
          position: absolute;
          top: -8px;
          right: -10px;
          background: red;
          color: white;
          font-size: 12px;
          padding: 2px 6px;
          border-radius: 50%;
        }

        .content { margin-top: 20px; }

        .empty-state {
          height: 200px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: white;
          border-radius: 10px;
          border: 1px dashed #d1d5db;
        }

        .notification-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          margin-bottom: 10px;
          border-radius: 10px;
          border: 1px solid #e5e7eb;
          background: white;
        }

        .notification-card.unread {
          border-left: 5px solid #2563eb;
          background: #f0f9ff;
        }

        .notification-card.read {
          opacity: 0.7;
        }

        .left {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .icon { color: #2563eb; }

        .view-btn {
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 14px;
          border-radius: 6px;
          cursor: pointer;
        }

        .tick-btn {
          background: green;
          color: white;
          border: none;
          padding: 6px 10px;
          border-radius: 50%;
          cursor: pointer;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        .tick-btn:disabled {
          background: #90EE90;
          cursor: not-allowed;
        }

        .cross-btn {
          background: red;
          color: white;
          border: none;
          padding: 6px 10px;
          border-radius: 50%;
          cursor: pointer;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
        }

        .cross-btn:disabled {
          background: #ffcccc;
          cursor: not-allowed;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .modal {
          background: white;
          padding: 20px;
          border-radius: 10px;
          width: 800px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .pdf-container {
          height: 500px;
          border: 1px solid #ddd;
          margin-top: 10px;
        }

        .pdf-container iframe {
          width: 100%;
          height: 100%;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 10px;
        }

        .download-btn {
          background: green;
          color: white;
          padding: 8px 14px;
          border: none;
          border-radius: 6px;
        }

        .close-btn {
          background: gray;
          color: white;
          padding: 8px 14px;
          border: none;
          border-radius: 6px;
        }

        @media (max-width: 768px) {
          .page { margin-left: 0; }
        }
          .accepted {
  border-left: 5px solid green;
  background: #f0fff4;
}

.rejected {
  border-left: 5px solid red;
  background: #fff5f5;
}
      `}</style>
    </MainLayout>
  );
}


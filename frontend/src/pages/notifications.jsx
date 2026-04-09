import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import MainLayout from "../components/MainLayout";
import { InboxOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Upload, message, Row, Col, Progress, Grid } from 'antd';

const BASE_URL = "http://127.0.0.1:8000";

const { Dragger } = Upload;
const { useBreakpoint } = Grid;

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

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

      // update UI instantly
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
  console.log("DEBUG NOTIF:", notif);
  alert("No file available");
  return;
}

    setSelectedFile(notif.quote.file_path);

    // mark as read when opened
    if (!notif.is_read) {
      markAsRead(notif.id);
    }
  };

  // ================= DOWNLOAD =================
  const handleDownload = () => {
    if (!selectedFile) return;
    window.open(`${BASE_URL}${selectedFile}`, "_blank");
  };

  return (
    <div className="app">
      <MainLayout>

        {/* HEADER WITH BADGE */}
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
            notifications.map(n => (
              <div
                key={n.id}
                className={`notification-card ${n.is_read ? "read" : "unread"}`}
              >

                {/* LEFT */}
                <div className="left">
                  <FaBell className="icon" />

                  <div>
                    <h3>{n.is_read ? "Quotation" : "New Quotation "}</h3>
                    <p>{n.message}</p>
                    <small>RFQ ID: {n.rfq_id}</small>
                  </div>
                </div>

                {/* ACTION */}
                <button
                  className="view-btn"
                  onClick={() => handleView(n)}
                >
                  View Quotation
                </button>

              </div>
            ))
          )}
        </div>

        {/* ================= MODAL ================= */}
        {selectedFile && (
          <div className="modal-overlay">
            <div className="modal">

              <h2>Quotation File</h2>

              {/* FIX: direct PDF rendering */}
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

      </MainLayout>

      {/* ================= STYLES ================= */}
      <style>{`
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          background: lightyellow;
        }

        .bell {
          position: relative;
          font-size: 22px;
        }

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

        .content {
          padding: 20px;
        }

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

        .icon {
          color: #2563eb;
        }

        .view-btn {
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 14px;
          border-radius: 6px;
          cursor: pointer;
        }

        /* MODAL */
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
      `}</style>
    </div>
  );
}
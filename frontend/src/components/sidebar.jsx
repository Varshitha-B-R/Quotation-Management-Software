import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaBell,
  FaHistory
} from "react-icons/fa";


export default function Sidebar() {
  const [openRFQ, setOpenRFQ] = useState(false);

  return (
    <>
      <div className="sidebar">
       
        <NavLink to="/buyer" className="nav-link">
          <FaHome /> Dashboard
        </NavLink>

        <NavLink to="/history" className="nav-link">
          <FaHistory
            className="icon"/>RFQ History
        </NavLink>

        <NavLink to="/notifications" className="nav-link">
          <FaBell /> Notifications
        </NavLink>

        
      </div>

      <style>{`
        .sidebar {
          width: 250px;
          background: #ffffff;
          border-right: 1px solid #e5e7eb;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          position: fixed;
          left: 0;
        }

        .logo {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 25px;
          color: #111827;
        }

        .nav-link {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 12px;
          padding: 10px 12px;
          margin-bottom: 6px;
          border-radius: 8px;
          text-decoration: none;
          color: #374151;
          font-size: 15px;
          transition: 0.2s ease;
        }

        .nav-link:hover {
          background: #f3f4f6;
        }

        .nav-link.active {
          background: #e8f0ff;
          color: #2563eb;
          font-weight: 600;
        }

       

        .arrow {
          transition: 0.3s ease;
        }

        .rotate {
          transform: rotate(180deg);
        }

        

        
        
      `}</style>
    </>
  );
}

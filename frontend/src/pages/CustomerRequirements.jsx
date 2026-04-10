import React, { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import {
  Card, Button, message, Spin, Tag, Grid,
  Descriptions, Modal, Typography, Divider
} from "antd";
import {
  ArrowLeftOutlined, ReloadOutlined,
  DownloadOutlined, PlusOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { rfqService } from "../services/api";
import RFQTable from "../components/RFQTable";

const { useBreakpoint } = Grid;
const { Title, Text } = Typography;

export default function CustomerRequirements() {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [rfqs, setRfqs] = useState([]);
  const [selectedRFQ, setSelectedRFQ] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // 🔥 QUOTATION STATES
  const [quoteFile, setQuoteFile] = useState(null);
  const [sending, setSending] = useState(false);

  // ================= FETCH =================
  useEffect(() => {
    fetchRfqs();
  }, []);

  const fetchRfqs = async () => {
    setLoading(true);
    try {
      const data = await rfqService.getRfqs();
      setRfqs(data || []);
    } catch {
      message.error("Failed to load RFQs");
    } finally {
      setLoading(false);
    }
  };

  // ================= VIEW =================
  const handleViewRfq = (rfq) => {
    setSelectedRFQ(rfq);
    setModalVisible(true);
    setQuoteFile(null);
  };

  // ================= FILE FILTER =================
  const get2DFiles = (files) =>
    files?.filter(f => f.toLowerCase().endsWith(".pdf")) || [];

  const get3DFiles = (files) =>
    files?.filter(f =>
      [".stp", ".step", ".iges", ".igs", ".stl"].some(ext =>
        f.toLowerCase().endsWith(ext)
      )
    ) || [];

  // ================= DOWNLOAD =================
  const downloadFile = (filePath) => {
    const url = rfqService.getFileUrl(filePath);
    window.open(url, "_blank");
  };

  // ================= UPLOAD =================
  const handleQuoteUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      message.error("Only PDF allowed");
      return;
    }

    setQuoteFile(file);
  };

  // ================= SEND =================
 const sendQuotation = async () => {
  if (!quoteFile || !selectedRFQ) {
    message.error("Missing RFQ or file");
    return;
  }

  const userId = localStorage.getItem("user_id");

  if (!userId) {
    message.error("User not logged in");
    return;
  }

  try {
    setSending(true);

    const formData = new FormData();
    formData.append("rfq_id", Number(selectedRFQ.id));
    formData.append("manufacturer_id", Number(userId));
    formData.append("file", quoteFile);

    const res = await fetch("http://127.0.0.1:8000/api/v1/send-quotation", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || "Upload failed");
    }

    message.success("Quotation sent successfully!");

    // ✅ REMOVE FROM UI INSTANTLY
    setRfqs((prev) =>
      prev.filter((item) => item.id !== selectedRFQ.id)
    );

    // ✅ RESET STATES
    setQuoteFile(null);
    setModalVisible(false);
    setSelectedRFQ(null);

  } catch (err) {
    console.error(err);
    message.error("Failed to send quotation");
  } finally {
    setSending(false);
  }
};
  // ================= FILE TABLE =================
  const renderFileTable = () => {
    if (!selectedRFQ) return null;

    const files = [
      ...get2DFiles(selectedRFQ.attachments).map((f, i) => ({
        type: "2D PDF",
        file: f,
        name: `Drawing_${i + 1}.pdf`
      })),
      ...get3DFiles(selectedRFQ.attachments).map((f, i) => ({
        type: "3D Model",
        file: f,
        name: `Model_${i + 1}`
      })),
      ...(selectedRFQ.extra_documents || []).map((f, i) => ({
        type: "Document",
        file: f,
        name: `Doc_${i + 1}`
      }))
    ];

    if (files.length === 0) {
      return <Text type="secondary">No files uploaded</Text>;
    }

    return (
      <div className="file-table">
        <div className="file-header">
          <div>Type</div>
          <div>Name</div>
          <div>Action</div>
        </div>

        {files.map((item, i) => (
          <div key={i} className="file-row">
            <div>
              <Tag color={
                item.type === "2D PDF"
                  ? "blue"
                  : item.type === "3D Model"
                  ? "purple"
                  : "gold"
              }>
                {item.type}
              </Tag>
            </div>

            <div className="file-name">{item.name}</div>

            <div>
              <Button
                size="small"
                icon={<DownloadOutlined />}
                onClick={() => downloadFile(item.file)}
              >
                Download
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ================= UI =================
  return (
    <MainLayout>

      {/* HEADER */}
 <Card className="top-card">
  
  {/* LEFT */}
  <div className="left">
    <Button
      icon={<ArrowLeftOutlined />}
      onClick={() => navigate("/dashboard")}
    >
      Back
    </Button>

    
  </div>

  {/* CENTER */}
  <div className="center">
    <Title level={3}>RFQs ({rfqs.length})</Title>
  </div>

{/* RIGHT (empty for balance) */}
<div className="right">
  <Button 
    type="primary" 
    icon={<PlusOutlined />} 
    size="large"
    onClick={() => navigate('/create')}
  >
    Create Project
  </Button>

  <Button shape="circle" onClick={() => navigate("/QuotationHistory")}>📜</Button>

  <Button
    shape="circle"
    icon={<ReloadOutlined />}
    onClick={fetchRfqs}
  />
</div>

</Card>
      {/* TABLE */}
      <Card>
        {loading ? (
          <div className="center">
            <Spin size="large" />
          </div>
        ) : (
          <RFQTable rfqs={rfqs} onView={handleViewRfq} />
        )}
      </Card>

      {/* MODAL */}
      <Modal
        title={`RFQ #${selectedRFQ?.id}`}
        open={modalVisible}
        width={900}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        {selectedRFQ && (
          <>
            {/* DETAILS */}
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Part">{selectedRFQ.part_name}</Descriptions.Item>
              <Descriptions.Item label="Qty">
                <Tag color="blue">{selectedRFQ.quantity}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Material">{selectedRFQ.material}</Descriptions.Item>
              <Descriptions.Item label="Deadline">{selectedRFQ.deadline}</Descriptions.Item>
              <Descriptions.Item label="Company">{selectedRFQ.company}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color="green">{selectedRFQ.status}</Tag>
              </Descriptions.Item>
            </Descriptions>

            {/* FILES */}
            <Divider>Files</Divider>
            {renderFileTable()}

            {/* SEND QUOTATION */}
            <Divider>Send Quotation</Divider>

            <div className="quote-upload-box">
              <div className="upload-icon">⬆</div>

              <p className="upload-title">Upload Quotation File</p>
              <p className="upload-sub">Only PDF files allowed</p>

              <input
                id="quoteUpload"
                type="file"
                accept=".pdf"
                hidden
                onChange={handleQuoteUpload}
              />

              <label htmlFor="quoteUpload" className="upload-btn">
                Browse File
              </label>

              {quoteFile && (
                <div className="file-preview">
                  ✅ {quoteFile.name}
                </div>
              )}
            </div>

            {/* BUTTON */}
            <div className="send-wrapper">
              <Button
                type="primary"
                className="send-btn"
                disabled={!quoteFile}
                loading={sending}
                onClick={() => sendQuotation()}
              >
                Send Quotation
              </Button>
            </div>
          </>
        )}
      </Modal>

      {/* ================= STYLES ================= */}
      <style>{`
   .top-card {
  position: relative;
  display: flex;
  align-items: center;
  height: 70px;
}

/* LEFT SIDE */
.left {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top:30px;
}

/* CENTER PERFECT */
.center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top:20px;
}

.center h3 {
  margin: 0;
}

/* RIGHT SIDE (keeps balance) */
.right {
  margin-left: auto;
  position: relative;
  left:1200px;
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100px;
  bottom:30px;
}
       
        /* FILE TABLE */
        .file-table {
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .file-header {
          display: grid;
          grid-template-columns: 120px 1fr 120px;
          background: #f3f4f6;
          padding: 10px;
          font-weight: 600;
        }

        .file-row {
          display: grid;
          grid-template-columns: 120px 1fr 120px;
          padding: 10px;
          border-top: 1px solid #f0f0f0;
          align-items: center;
        }

        /* UPLOAD */
        .quote-upload-box {
          border: 2px dashed #d1d5db;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          background: #f9fafb;
        }

        .upload-btn {
          background: #2563eb;
          color: white;
          padding: 8px 18px;
          border-radius: 6px;
          cursor: pointer;
        }

        .file-preview {
          margin-top: 10px;
          color: green;
        }

        /* BUTTON FIXED */
        .send-wrapper {
          margin-top: 15px;
          display: flex;
          justify-content: flex-end;
        }

        .send-btn {
          width: 200px;
          height: 40px;
          font-weight: 600;
          border-radius: 8px;
        }
      `}</style>

    </MainLayout>
  );
}
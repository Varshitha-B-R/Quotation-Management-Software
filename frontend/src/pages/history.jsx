import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../components/MainLayout";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { Button, Grid, Input, Modal, Descriptions, Tag, Divider, Typography, Table } from "antd";
import api from "../services/api.js";

const { useBreakpoint } = Grid;
const { Title, Text } = Typography;

const BASE_URL = "http://127.0.0.1:8000";

export default function History() {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRFQ, setSelectedRFQ] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const navigate = useNavigate();
  const screens = useBreakpoint();
   
    const isMobile = !screens.md;

  const userId = Number(localStorage.getItem("user_id"));

  useEffect(() => {
    if (!userId) return;

    fetch(`${BASE_URL}/api/v1/submitted-rfqs?user_id=${userId}`)
      .then((res) => res.json())
      .then((data) => setRfqs(Array.isArray(data) ? data : []))
      .catch(() => setRfqs([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted": return "blue";
      case "rejected": return "red";
      case "closed": return "default";
      default: return "green";
    }
  };

  const filteredRFQs = rfqs.filter((rfq) =>
    rfq.title?.toLowerCase().includes(search.toLowerCase())
  );

  const handleView = (rfq) => {
    setSelectedRFQ(rfq);
    setModalVisible(true);
  };

  const get2DFiles = (files) =>
    files?.filter(f => f.toLowerCase().endsWith(".pdf")) || [];

  const get3DFiles = (files) =>
    files?.filter(f =>
      [".stp", ".step", ".iges", ".igs", ".stl"].some(ext =>
        f.toLowerCase().endsWith(ext)
      )
    ) || [];

  const rfqService = {
    getFileUrl: (filePath) => `${BASE_URL}${filePath}`
  };

  const downloadFile = (filePath) => {
    window.open(rfqService.getFileUrl(filePath), "_blank");
  };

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

    const columns = [
      {
        title: "Type",
        dataIndex: "type",
        key: "type"
      },
      {
        title: "File",
        dataIndex: "name",
        key: "name",
        render: (name, record) => (
          <a onClick={() => downloadFile(record.file)} style={{ cursor: "pointer", color: "#2563eb" }}>
            {name}
          </a>
        )
      }
    ];

    return <Table dataSource={files} columns={columns} pagination={false} size="small" />;
  };

  return (
    <div className="layout">
      <MainLayout>
        <div className="page">
          {/* HEADER */}
          <div className="header-row">
            <div className="left">
              <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/buyer')}
              size={isMobile ? 'small' : 'default'}
            >
              {isMobile ? '←' : 'Back'}
            </Button>
              <div className="header">
                <h1>RFQ History</h1>
                
              </div>
            </div>

            <div className="right">
              <Button
                type="primary"
                onClick={() => navigate("/buyer")}
              >
                + Create RFQ
              </Button>
            </div>
          </div>

          {/* SEARCH */}
          <div className="search-bar">
            <Input
              placeholder="Search RFQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* CARDS */}
          <div className="card-container">
            {filteredRFQs.map((rfq) => (
              <div
                key={rfq.id}
                className="rfq-card"
                onClick={() => handleView(rfq)}
              >
                <div className="card-top">
                  <h3>{rfq.title || "Untitled RFQ"}</h3>
                  <Tag color={getStatusColor(rfq.status)}>
                    {rfq.status || "active"}
                  </Tag>
                </div>

                <div className="card-body">
                  <div>
                    <span>Part</span>
                    <p>{rfq.part_name}</p>
                  </div>

                  <div>
                    <span>Qty</span>
                    <p>{rfq.quantity}</p>
                  </div>

                  <div>
                    <span>Deadline</span>
                    <p>{rfq.deadline}</p>
                  </div>

                  <div>
                    <span>Quotes</span>
                    <p className="quotes">{rfq.quotes_received || 0}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MODAL */}
        <Modal
          title={`RFQ #${selectedRFQ?.id}`}
          open={modalVisible}
          width={800}
          onCancel={() => setModalVisible(false)}
          footer={null}
        >
          {selectedRFQ && (
            <>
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

              <Divider />

              <div className="description">
                <Title level={5}>Description</Title>
                <Text>
                  {selectedRFQ.description || "No description provided"}
                </Text>
              </div>
            </>
          )}
        </Modal>

        {/* STYLES */}
        <style>{`
.layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fb;
}

.page {
  padding: 25px 35px;
  width: 100%;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  background-color: lightyellow;
}

.left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.search-bar {
  margin-bottom: 20px;
}

.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 18px;
}

.rfq-card {
  background: white;
  border-radius: 12px;
  padding: 18px;
  border: 1px solid #e5e7eb;
  cursor: pointer;
  transition: all 0.25s ease;
}

.rfq-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.08);
}

.card-top {
  display: flex;
  justify-content: space-between;
}

.card-body {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.card-body span {
  font-size: 12px;
  color: #6b7280;
}

.card-body p {
  font-weight: 600;
  margin: 2px 0 0;
}

.quotes {
  color: #2563eb;
}
  .header {
  position: relative;
  left: 450px;
  }
        `}</style>
      </MainLayout>
    </div>
  );
}

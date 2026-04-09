import React, { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import {
  Card,
  Table,
  Tag,
  Button,
  Typography,
  Modal,
  Descriptions,
  Spin,
  message,
  Empty,
  Divider
} from "antd";
import {
  ArrowLeftOutlined,
  DownloadOutlined,
  EyeOutlined,
  ReloadOutlined,
  FilePdfOutlined,
  FileOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

export default function QuotationHistory() {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);

  // ================= FETCH =================
  const fetchHistory = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("user_id");

      const res = await fetch(
        `http://127.0.0.1:8000/api/v1/send-quotation/${userId}`
      );

      const result = await res.json();

      if (Array.isArray(result)) {
        setData(result);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to load quotation history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // ================= DOWNLOAD =================
  const downloadFile = (filePath) => {
    if (!filePath) {
      message.warning("No file available");
      return;
    }
    window.open(`http://127.0.0.1:8000${filePath}`, "_blank");
  };

  // ================= STATUS COLOR =================
  const getStatusColor = (status) => {
    if (status === "Accepted") return "green";
    if (status === "Rejected") return "red";
    return "orange";
  };

  // ================= FILE ICON =================
  const getFileIcon = (file) => {
    if (!file) return <FileOutlined />;
    if (file.endsWith(".pdf")) return <FilePdfOutlined />;
    return <FileOutlined />;
  };

  // ================= TABLE =================
  const columns = [
    {
      title: "RFQ",
      dataIndex: "rfq_id",
      width: 80,
    },
    {
      title: "Part",
      dataIndex: "part_name",
    },
    {
      title: "Company",
      dataIndex: "company",
    },
    {
      title: "Qty",
      dataIndex: "quantity",
      render: (q) => <Tag color="blue">{q}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) => (
        <Tag color={getStatusColor(s)}>
          {s || "Sent"}
        </Tag>
      ),
    },
    {
      title: "Quotation",
      dataIndex: "quotation_file",
      render: (file) => (
        <Button
          type="link"
          icon={<DownloadOutlined />}
          onClick={() => downloadFile(file)}
        >
          PDF
        </Button>
      ),
    },
    {
      title: "Files",
      render: (_, record) => (
        <Tag color="purple">
          {(record.attachments?.length || 0) +
            (record.extra_documents?.length || 0)}{" "}
          Files
        </Tag>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          onClick={() => {
            setSelected(record);
            setOpen(true);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <MainLayout>
      {/* HEADER */}
     <Card className="header-card">
  <div className="header-left">
    <Button
      icon={<ArrowLeftOutlined />}
      onClick={() => navigate("/customer-requirements")}
    >
      Back
    </Button>
  </div>

  <div className="header-center">
    <Title level={4} style={{ margin: 0 }}>
      Quotation History ({data.length})
    </Title>
  </div>

  <div className="header-right">
    <Button icon={<ReloadOutlined />} onClick={fetchHistory} >Refresh</Button>
  </div>
</Card>

      {/* TABLE */}
      <Card>
        {loading ? (
          <div className="center">
            <Spin size="large" />
          </div>
        ) : data.length === 0 ? (
          <Empty description="No quotations found" />
        ) : (
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 6 }}
          />
        )}
      </Card>

      {/* MODAL */}
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={700}
        title="Quotation Details"
      >
        {selected && (
          <>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="RFQ">
                {selected.rfq_id}
              </Descriptions.Item>

              <Descriptions.Item label="Part">
                {selected.part_name}
              </Descriptions.Item>

              <Descriptions.Item label="Company">
                {selected.company}
              </Descriptions.Item>

              <Descriptions.Item label="Quantity">
                {selected.quantity}
              </Descriptions.Item>

              <Descriptions.Item label="Status">
                <Tag color={getStatusColor(selected.status)}>
                  {selected.status || "Sent"}
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Date">
                {new Date(selected.created_at).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            {/* 2D/3D FILES */}
            <Title level={5}>2D / 3D Files</Title>
            {selected.attachments?.length ? (
              selected.attachments.map((f, i) => (
                <Button
                  key={i}
                  icon={getFileIcon(f)}
                  style={{ margin: 5 }}
                  onClick={() => downloadFile(f)}
                >
                  File {i + 1}
                </Button>
              ))
            ) : (
              <Empty description="No CAD files" />
            )}

            <Divider />

            {/* DOCUMENTS */}
            <Title level={5}>Documents</Title>
            {selected.extra_documents?.length ? (
              selected.extra_documents.map((f, i) => (
                <Button
                  key={i}
                  icon={getFileIcon(f)}
                  style={{ margin: 5 }}
                  onClick={() => downloadFile(f)}
                >
                  Doc {i + 1}
                </Button>
              ))
            ) : (
              <Empty description="No documents" />
            )}

            <Divider />

            {/* QUOTATION */}
            <Title level={5}>Quotation PDF</Title>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={() =>
                downloadFile(selected.quotation_file)
              }
            >
              Download Quotation
            </Button>
          </>
        )}
      </Modal>

      {/* STYLES */}
      <style>{`
       .header-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  flex: 1;
  position: relative;
  top: 30px;
}

.header-center {
  flex: 1;
  text-align: center;
  position: relative;
  left:500px;
}

.header-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  position: relative;
  left:900px;
  bottom:30px;
}
      `}</style>
    </MainLayout>
  );
}
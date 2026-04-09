import React, { useState, useEffect } from 'react';
import { Badge, Card, Button, Upload, message, Table, Space, Popconfirm, Modal, InputNumber, Input, Form, Tabs, Divider, Grid, Descriptions, Statistic, Row, Col, Tag } from 'antd';
import { InboxOutlined, ArrowLeftOutlined, DeleteOutlined, ReloadOutlined, PlusOutlined, EditOutlined, InfoCircleOutlined, FileOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined, BarChartOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/MainLayout';
import { adminService, rfqService } from '../services/api';
import RFQTable from '../components/RFQTable';

const { Dragger } = Upload;
const { useBreakpoint } = Grid;

const AdminPage = () => {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const isTablet = !screens.lg;

  // === EXISTING MACHINE ADMIN STATES ===
  const [uploading, setUploading] = useState(false);
  const [excelFile, setExcelFile] = useState(null);
  const [documentsFileList, setDocumentsFileList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [machineData, setMachineData] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [editRate, setEditRate] = useState(0);
  const [manualEntryOpen, setManualEntryOpen] = useState(false);
  const [manualForm] = Form.useForm();
  const [submittingManual, setSubmittingManual] = useState(false);

  // === NEW RFQ STATES ===
  const [rfqs, setRfqs] = useState([]);
  const [rfqLoading, setRfqLoading] = useState(false);
  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState(null);
  const [rfqRefreshKey, setRfqRefreshKey] = useState(0);

  useEffect(() => {
    // Existing machine fetches
    fetchStats();
    fetchMachineData();
    
    // NEW: Fetch RFQs
    fetchRfqs();
  }, [rfqRefreshKey]);

  // === EXISTING FUNCTIONS ===
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const data = await adminService.getMachineStats();
      setStats(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchMachineData = async () => {
    setLoadingMachines(true);
    try {
      const data = await adminService.getMachineList();
      if (data.success) {
        setMachineData(data.machines || []);
      }
    } finally {
      setLoadingMachines(false);
    }
  };

  const handleUpload = async () => {
    if (!excelFile) {
      message.error('Please select an Excel file');
      return;
    }

    const formData = new FormData();
    formData.append('file', excelFile);
    documentsFileList.forEach(file => {
      formData.append('documents', file);
    });

    try {
      setUploading(true);
      const result = await adminService.uploadMachineData(formData);
      if (result.success) {
        message.success('Upload successful');
        setExcelFile(null);
        setDocumentsFileList([]);
        fetchStats();
        fetchMachineData();
      }
    } catch (error) {
      message.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // === NEW RFQ FUNCTIONS ===
  const fetchRfqs = async () => {
    setRfqLoading(true);
    try {
      const data = await rfqService.getRfqs();
      setRfqs(data || []);
    } catch (error) {
      console.error('Failed to fetch RFQs:', error);
      message.error('Failed to load RFQs');
    } finally {
      setRfqLoading(false);
    }
  };

  const handleViewRfq = (rfq) => {
    setSelectedRFQ(rfq);
    setRfqModalOpen(true);
  };

  const handleRfqAction = (rfq, action) => {
    message.info(`"${action}" action for RFQ #${rfq.id} - Backend endpoint needed`);
    // TODO: Implement backend PUT /submitted-rfqs/{id}/status
    // setTimeout(() => fetchRfqs(), 1000);
  };

  const downloadFile = (filePath) => {
    const link = document.createElement('a');
    link.href = `${window.location.protocol}//${window.location.hostname}:8000/api/v1/download?file_path=${encodeURIComponent(filePath)}`;
    link.target = '_blank';
    link.download = filePath.split('/').pop();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileGroups = (files, type) => {
    if (!files) return [];
    return files.filter(f => f.toLowerCase().endsWith(`.${type}`));
  };

  // RFQ Stats
  const rfqStats = {
    total: rfqs.length,
    open: rfqs.filter(r => r.status === 'Open').length,
    others: rfqs.length - rfqs.filter(r => ['Open', 'active'].includes(r.status)).length
  };

  // === EXISTING UPLOAD PROPS ===
  const uploadProps = {
    beforeUpload: (file) => {
      setExcelFile(file);
      return false;
    },
    onRemove: () => setExcelFile(null),
    fileList: excelFile ? [excelFile] : []
  };

  const documentUploadProps = {
    multiple: true,
    beforeUpload: (file) => {
      setDocumentsFileList(prev => [...prev, file]);
      return false;
    },
    onRemove: (file) => {
      setDocumentsFileList(prev => prev.filter(f => f.uid !== file.uid));
    },
    fileList: documentsFileList
  };

  const machineColumns = [
    { title: 'Sl. No', render: (_, __, i) => i + 1 },
    { title: 'WC Code', dataIndex: 'Work_Center_Code' },
    { title: 'WC Type', dataIndex: 'Work_Center_Type' },
    { title: 'Make', dataIndex: 'Machine_Make' },
    { title: 'Model', dataIndex: 'Machine_Model' },
    { title: 'Rate', dataIndex: 'Hourly_Rate' }
  ];

  // === UPDATED TABS ===
  const tabItems = [
    {
      key: 'bulk',
      label: 'Upload (Excel)',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <InfoCircleOutlined /> Upload Excel with machine data
          </div>
          <Dragger {...uploadProps} style={{ marginBottom: 16 }}>
            <p className="ant-upload-text">Upload Excel File</p>
          </Dragger>
          <div style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 8 }}>Upload Additional Documents</div>
            <Dragger {...documentUploadProps}>
              <p className="ant-upload-text">Upload Documents</p>
            </Dragger>
          </div>
          <div style={{ marginTop: 16 }}>
            <Button type="primary" onClick={handleUpload} loading={uploading}>
              Upload File
            </Button>
          </div>
        </div>
      )
    },
    {
      key: 'manual',
      label: 'Manual Entry',
      children: (
        <Button onClick={() => setManualEntryOpen(true)}>
          Add Machine
        </Button>
      )
    },
    // === NEW RFQ TAB ===
    {
      key: 'rfqs',
      label: (
        <Space>
          <BarChartOutlined />
          RFQ Management
          <Badge 
            count={rfqStats.total} 
            style={{ backgroundColor: '#52c41a' }} 
            offset={[-5, 5]}
          />
        </Space>
      ),
      children: (
        <div>
          {/* RFQ Stats */}
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={8}>
              <Statistic 
                title="Total RFQs" 
                value={rfqStats.total} 
                valueStyle={{ color: '#1890ff' }}
                prefix={<FileOutlined />}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Statistic 
                title="Open RFQs" 
                value={rfqStats.open} 
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Statistic 
                title="Closed" 
                value={rfqStats.others} 
                valueStyle={{ color: '#faad14' }}
              />
            </Col>
          </Row>
          
          {/* Refresh + Table */}
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchRfqs}
              loading={rfqLoading}
            >
              Refresh RFQs
            </Button>
          </div>
          
          <RFQTable
            rfqs={rfqs}
            loading={rfqLoading}
            onView={handleViewRfq}
            onAction={handleRfqAction}
            role="admin"
            showActions={true}
          />
        </div>
      )
    }
  ];

  return (
    <MainLayout>
      <div style={{ padding: 10 }}>
        <Card>
          <Tabs items={tabItems} />
        </Card>

        {/* Existing Machine Table */}
        <Card style={{ marginTop: 20 }}>
          <Table
            columns={machineColumns}
            dataSource={machineData}
            rowKey="id"
            loading={loadingMachines}
          />
        </Card>

        {/* Existing Modals */}
        <Modal
          title="Edit Rate"
          open={editOpen}
          onCancel={() => setEditOpen(false)}
          onOk={() => setEditOpen(false)}
        >
          <InputNumber value={editRate} onChange={setEditRate} />
        </Modal>

        <Modal
          title="Add Machine"
          open={manualEntryOpen}
          onCancel={() => setManualEntryOpen(false)}
          onOk={() => setManualEntryOpen(false)}
        >
          <Form form={manualForm} layout="vertical">
            <Form.Item name="work_center_code" label="Code">
              <Input />
            </Form.Item>
          </Form>
        </Modal>

        {/* NEW RFQ Details Modal */}
        <Modal
          title={`RFQ #${selectedRFQ?.id} - ${selectedRFQ?.title}`}
          open={rfqModalOpen}
          width={800}
          onCancel={() => {
            setRfqModalOpen(false);
            setSelectedRFQ(null);
          }}
          footer={null}
        >
          {selectedRFQ && (
            <div>
              <Descriptions 
                bordered 
                column={isMobile ? 1 : 2} 
                size="small"
                title="RFQ Details"
              >
                <Descriptions.Item label="Part Name">
                  {selectedRFQ.part_name}
                </Descriptions.Item>
                <Descriptions.Item label="Quantity">
                  <Tag color="blue">{selectedRFQ.quantity}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Material">
                  {selectedRFQ.material || 'Not specified'}
                </Descriptions.Item>
                <Descriptions.Item label="Deadline">
                  {selectedRFQ.deadline || 'No deadline'}
                </Descriptions.Item>
                <Descriptions.Item label="Status" span={2}>
                  <Tag color="green">{selectedRFQ.status}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Company">
                  {selectedRFQ.company || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Created">
                  {new Date(selectedRFQ.created_at).toLocaleString()}
                </Descriptions.Item>
              </Descriptions>

              {/* Files */}
              <Divider />
              <div>
                <h4 style={{ marginBottom: 16 }}>Files ({getFileCount(selectedRFQ.attachments, selectedRFQ.extra_documents)})</h4>
                
                {/* Attachments */}
                {selectedRFQ.attachments?.length > 0 && (
                  <>
                    <h5>Attachments</h5>
                    {selectedRFQ.attachments.map((file, i) => (
                      <Button 
                        key={`att-${i}`} 
                        icon={<DownloadOutlined />} 
                        onClick={() => downloadFile(file)}
                        style={{ marginRight: 8, marginBottom: 8 }}
                        size="small"
                      >
                        {file.split('/').pop()}
                      </Button>
                    ))}
                  </>
                )}

                {/* Documents */}
                {selectedRFQ.documents?.length > 0 && (
                  <>
                    <h5 style={{ marginTop: 16 }}>Documents</h5>
                    {selectedRFQ.documents.map((file, i) => (
                      <Button 
                        key={`doc-${i}`} 
                        icon={<DownloadOutlined />} 
                        onClick={() => downloadFile(file)}
                        style={{ marginRight: 8, marginBottom: 8 }}
                        size="small"
                      >
                        {file.split('/').pop()}
                      </Button>
                    ))}
                  </>
                )}
              </div>
{/* Extra Documents */}
{selectedRFQ.extra_documents?.length > 0 && (
  <>
    <h5 style={{ marginTop: 16 }}>Extra Documents</h5>
    {selectedRFQ.extra_documents.map((file, i) => (
      <Button 
        key={`extra-${i}`} 
        icon={<DownloadOutlined />} 
        onClick={() => downloadFile(file)}
        style={{ marginRight: 8, marginBottom: 8 }}
        size="small"
      >
        {file.split('/').pop()}
      </Button>
    ))}
  </>
)}
              <Divider />
              <Space style={{ width: '100%', justifyContent: 'flex-end', display: 'flex' }}>
                <Button 
                  type="primary" 
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleRfqAction(selectedRFQ, 'approve')}
                >
                  Approve RFQ
                </Button>
                <Button 
                  danger 
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleRfqAction(selectedRFQ, 'reject')}
                >
                  Reject RFQ
                </Button>
              </Space>
            </div>
          )}
        </Modal>
      </div>
    </MainLayout>
  );
};

export default AdminPage;


import React from 'react';
import { Table, Tag, Space, Button, Avatar, Typography, Badge, Grid } from 'antd';
import { EyeOutlined, DownloadOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const RFQTable = ({ 
  rfqs = [], 
  loading = false, 
  onView, 
  onAction, 
  showActions = true,
  role = 'admin' // 'admin' | 'buyer'
}) => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const navigate = useNavigate();

  const getFileCount = (attachments = [], extra_documents = []) => {
    const totalFiles = (attachments || []).length + (extra_documents || []).length;
    return totalFiles > 0 ? totalFiles : 0;
  };

  const statusConfig = {
    Open: { color: 'blue', label: 'Open' },
    active: { color: 'green', label: 'Active' },
    closed: { color: 'red', label: 'Closed' },
    awarded: { color: 'purple', label: 'Awarded' }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
      render: (id) => <Text strong>{id}</Text>
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title, record) => (
        <Space direction="vertical" size={0}>
          <Text ellipsis style={{ maxWidth: 200 }}>{title || record.part_name}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Part: {record.part_name}
          </Text>
        </Space>
      )
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      render: (company) => company || 'N/A'
    },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      align: 'center',
      render: (qty) => <Text strong>{qty}</Text>
    },
    {
      title: isMobile ? 'Files' : 'Files',
      key: 'files',
      width: isMobile ? 60 : 80,
      align: 'center',
      render: (_, record) => {
        const fileCount = getFileCount(record.attachments, record.extra_documents);
        return fileCount > 0 ? (
          <Badge count={fileCount} size="small">
            <DownloadOutlined style={{ fontSize: 16, color: '#1890ff' }} />
          </Badge>
        ) : (
          <Text type="secondary">-</Text>
        );
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const config = statusConfig[record.status] || { color: 'default', label: record.status };
        return (
          <Tag color={config.color} style={{ borderRadius: 12 }}>
            {config.label}
          </Tag>
        );
      }
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: isMobile ? 100 : 140,
      render: (date) => date ? new Date(date).toLocaleDateString() : '-'
    },
    ...(showActions ? [{
      title: 'Actions',
      key: 'actions',
      width: isMobile ? 120 : 160,
      align: 'center',
      render: (_, record) => (
        <Space size="small" direction={isMobile ? 'vertical' : 'horizontal'}>
          <Button 
            type="link" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (onView) onView(record);
              else navigate(`/rfq/${record.id}`);
            }}
          >
            {isMobile ? '' : 'View'}
          </Button>
          {role === 'admin' && (
            <>
              <Button 
                type="link" 
                icon={<CheckCircleOutlined />} 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.(record, 'approve');
                }}
                title="Approve"
              />
              <Button 
                type="link" 
                icon={<CloseCircleOutlined />} 
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.(record, 'reject');
                }}
                title="Reject"
              />
            </>
          )}
        </Space>
      )
    }] : [])
  ];

  return (
    <Table
      columns={columns}
      dataSource={rfqs}
      rowKey="id"
      loading={loading}
      pagination={{ 
        pageSize: isMobile ? 8 : 10,
        showSizeChanger: false,
        showQuickJumper: false
      }}
      size="middle"
      scroll={{ x: isMobile ? 800 : 1200 }}
      locale={{ emptyText: 'No RFQs found' }}
      onRow={(record) => ({
        onClick: () => onView?.(record)
      })}
      style={{ borderRadius: 8 }}
    />
  );
};

export default RFQTable;


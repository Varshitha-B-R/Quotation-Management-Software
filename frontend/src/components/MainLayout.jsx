import React from 'react';
import { Layout, Typography, theme, Grid, Button } from 'antd';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;
const { useBreakpoint } = Grid;

const MainLayout = ({ children }) => {
  const {
    token: { borderRadiusLG },
  } = theme.useToken();

  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const navigate = useNavigate();

  // ✅ LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.clear(); // remove user data
    navigate("/"); // redirect to signin page
  };

  return (
    <Layout style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* ===== HEADER ===== */}
      <Header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#193cb8',
          padding: isMobile ? '0 16px' : '0 24px',
          zIndex: 1000,
          flexDirection: isMobile ? 'column' : 'row',
          height: isMobile ? 'auto' : '64px',
          minHeight: isMobile ? '80px' : '64px'
        }}
      >
        {/* LEFT: LOGO */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src="/src/assets/cmti.webp" 
            alt="CMTI Logo"
            style={{ height: isMobile ? '32px' : '40px', filter: 'brightness(0) invert(1)' }}
          />
        </div>

        {/* CENTER: TITLE */}
        <Title 
          level={4} 
          style={{ 
            margin: 0, 
            color: '#fff',
            fontSize: isMobile ? '16px' : '18px',
            textAlign: 'center'
          }}
        >
          {isMobile ? 'Quotation Management' : 'Quotation Management Software'}
        </Title>

        {/* RIGHT: LOGOUT BUTTON */}
        <Button 
          onClick={handleLogout}
          style={{
            background: '#fff',
            color: '#193cb8',
            fontWeight: 'bold',
            borderRadius: '4px'
          }}
        >
          Logout
        </Button>
      </Header>

      {/* ===== CONTENT ===== */}
      <Content
        style={{
          background: '#f5f5f5',
          padding: isMobile ? '16px' : '24px',
          marginTop: isMobile ? '80px' : '64px',
          marginBottom: isMobile ? '40px' : '64px',
          flex: 1,
          overflowY: 'auto'
        }}
      >
        <div style={{ minHeight: 280, borderRadius: borderRadiusLG }}>
          {children}
        </div>
      </Content>

      {/* ===== FOOTER ===== */}
      <Footer
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          textAlign: 'center',
          background: '#193cb8',
          color: '#fff',
          padding: isMobile ? '8px 16px' : '16px 24px',
          fontSize: isMobile ? '12px' : '14px',
          height: isMobile ? '40px' : '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {isMobile ? '©' : 'Quotation Management Software ©'} {new Date().getFullYear()} CMTI
      </Footer>
    </Layout>
  );
};

export default MainLayout;
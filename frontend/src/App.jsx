import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CreateProject from './pages/CreateProject';
import ProjectDetails from './pages/ProjectDetails';
import AdminPage from './pages/AdminPage';
import CostVersionsPage from './pages/CostVersionsPage';
import Signin from './signin.jsx';
import BuyerPage from './pages/BuyerPage';
import CustomerRequirements from './pages/CustomerRequirements.jsx';
import Notifications from './pages/notifications.jsx';
import QuotationHistory from './pages/QuotationHistory.jsx';
import History from './pages/history.jsx';
import CreateRFQ from './pages/CreateRFQ.jsx';

import './App.css';

function App() {
  return (
    <Router future={{v7_startTransition: true, v7_relativeSplatPath: true}}>
      <Routes>
        <Route path="/" element={<Signin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create" element={<CreateProject />} />
        <Route path="/project/:id" element={<ProjectDetails />} />
        <Route path="/project/:id/versions" element={<CostVersionsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/buyer" element={<BuyerPage />} />
        <Route path="/buyer/notifications" element={<Notifications />} />
<Route path="/buyer/history" element={<div>History Page Coming Soon</div>} />
        <Route path="/create-rfq" element={<CreateRFQ />} />
        <Route path="/customerrequirements" element={<CustomerRequirements />} />
        <Route path="/customer-requirements" element={<CustomerRequirements />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/history" element={<History />} />
        <Route path="/QuotationHistory" element={<QuotationHistory />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;


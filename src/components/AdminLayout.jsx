// src/components/AdminLayout.jsx
import React from 'react';
import AdminSidebar from './AdminSidebar';
import '../styles/AdminLayout.scss';

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <AdminSidebar isOpen={true} />
      </div>

      {/* Main content */}
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;

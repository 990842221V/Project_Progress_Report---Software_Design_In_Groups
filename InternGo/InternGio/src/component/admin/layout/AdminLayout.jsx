import React, { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopNavbar from './AdminTopNavbar';

const AdminLayout = ({ children, pageTitle = 'Admin Dashboard', pageSubtitle = 'System overview & governance' }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex bg-gray-50 min-h-screen">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-64 flex-1 flex flex-col min-w-0">
        <AdminTopNavbar
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
          toggleSidebar={() => setSidebarOpen(prev => !prev)}
        />

        <main className="p-6 flex-1">
          {children}
        </main>

        <footer className="bg-white border-t border-gray-200 p-4">
          <div className="text-center text-gray-600 text-sm">
            © 2026 InternGo Administration Portal. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;

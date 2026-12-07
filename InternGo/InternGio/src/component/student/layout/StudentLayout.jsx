import React, { useState } from 'react';
import StudentSidebar from './StudentSidebar';
import StudentTopNavbar from './StudentTopNavbar';

const StudentLayout = ({ children, pageTitle = 'Dashboard', pageSubtitle = 'Welcome back!' }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileOpen(prev => !prev);
    } else {
      setIsSidebarCollapsed(prev => !prev);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-inter">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className={`${mobileOpen ? 'block' : 'hidden'} md:block`}>
        <StudentSidebar
          isCollapsed={isSidebarCollapsed}
          onNavigate={() => setMobileOpen(false)}
        />
      </div>

      <div className={`content-transition flex-1 flex flex-col min-w-0 ml-0 ${isSidebarCollapsed ? 'md:ml-sidebar-collapsed' : 'md:ml-sidebar'}`}>
        <StudentTopNavbar
          toggleSidebar={toggleSidebar}
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
        />

        <main className="p-6 flex-1">
          {children}
        </main>

        <footer className="bg-white border-t border-gray-200 p-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-2 md:mb-0">
              <p className="text-gray-600 text-sm">© 2026 InternGo Student Portal. All rights reserved.</p>
            </div>
            <div className="flex space-x-6 text-sm text-gray-500">
              <span>Internships</span>
              <span>Applications</span>
              <span>Career Support</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default StudentLayout;

import React, { useState } from 'react';
import StudentSidebar from './StudentSidebar';
import StudentTopNavbar from './StudentTopNavbar';

const StudentLayout = ({ children, pageTitle = "Dashboard", pageSubtitle = "Welcome back, John!" }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-inter">
      {/* Sidebar is hidden on mobile by default in this specific layout logic, 
          or you can choose to show it. Here we keep it fixed. */}
      <div className={isSidebarCollapsed ? 'hidden md:block' : 'block'}>
        <StudentSidebar isCollapsed={isSidebarCollapsed} />
      </div>
      
      {/* FIX: Added 'ml-0' for mobile and 'md:ml-...' for desktop.
         This ensures content isn't pushed off-screen on small devices.
      */}
      <div className={`content-transition flex-1 ml-0 ${isSidebarCollapsed ? 'md:ml-sidebar-collapsed' : 'md:ml-sidebar'}`}>
        <StudentTopNavbar 
          toggleSidebar={toggleSidebar}
          pageTitle={pageTitle}
          pageSubtitle={pageSubtitle}
        />
        
        <main className="p-6 pt-24">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 p-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-gray-600">© 2024 InternGo. All rights reserved.</p>
            </div>
            <div className="flex space-x-6">
              <a href="#" className="text-gray-600 hover:text-primary">Privacy Policy</a>
              <a href="#" className="text-gray-600 hover:text-primary">Terms of Service</a>
              <a href="#" className="text-gray-600 hover:text-primary">Help Center</a>
              <a href="#" className="text-gray-600 hover:text-primary">Contact Us</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default StudentLayout;
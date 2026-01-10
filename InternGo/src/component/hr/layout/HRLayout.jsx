import React from 'react';
import HRSidebar from './HRSidebar';
import HRTopNavbar from './HRTopNavbar';

const HRLayout = ({ children, pageTitle = "Dashboard" }) => {
  return (
    <div className="flex bg-gray-50 min-h-screen">
      <HRSidebar />
      
      <div className="ml-64 flex-1">
        <HRTopNavbar pageTitle={pageTitle} />
        
        <main className="p-6">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 p-4">
          <div className="text-center text-gray-600 text-sm">
            © 2024 InternGo HR Portal. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HRLayout;
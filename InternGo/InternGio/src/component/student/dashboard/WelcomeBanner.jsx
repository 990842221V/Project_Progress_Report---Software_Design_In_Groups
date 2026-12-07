import React from 'react';
import { FaSearch } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Button from '../../shared/Button';

const WelcomeBanner = ({ userName = "Student", pendingCount = 0 }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 text-white mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-2">Welcome back, {userName}!</h1>
          <p className="text-blue-100">
            You have {pendingCount} applications submitted. Keep up the momentum!
          </p>
        </div>
        <Button 
          onClick={() => navigate('/student/internship-search')}
          className="mt-4 md:mt-0 bg-white text-primary hover:bg-gray-100 border-none"
          icon={<FaSearch />}
        >
          Find Internships
        </Button>
      </div>
    </div>
  );
};

export default WelcomeBanner;
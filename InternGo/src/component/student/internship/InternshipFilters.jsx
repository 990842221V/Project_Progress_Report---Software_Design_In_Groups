import React from 'react';
import { FaSearch } from 'react-icons/fa';
import Card from '../../shared/Card';
import Button from '../../shared/Button';

const InternshipFilters = () => {
  return (
    <Card className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Job title, company, keyword..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">Any Location</option>
            <option value="remote">Remote</option>
            <option value="usa">United States</option>
            <option value="canada">Canada</option>
            <option value="europe">Europe</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
          <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">All Industries</option>
            <option value="tech">Technology</option>
            <option value="finance">Finance</option>
            <option value="healthcare">Healthcare</option>
            <option value="marketing">Marketing</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
          <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="">Any Duration</option>
            <option value="summer">Summer (3 months)</option>
            <option value="fall">Fall (4 months)</option>
            <option value="spring">Spring (4 months)</option>
            <option value="year">1 Year</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end mt-6">
        <Button variant="ghost" className="mr-4">Clear Filters</Button>
        <Button>Search Internships</Button>
      </div>
    </Card>
  );
};

export default InternshipFilters;
import StudentNavbar from '../../component/navigationBar/studentNav';

const StudentDashboard = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* The Navbar sits at the top */}
      <StudentNavbar />
      
      {/* Main Content - Add 'pt-20' padding-top so content isn't hidden behind the fixed navbar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back to your internship portal.</p>
        
        {/* Your dashboard cards go here... */}
      </main>
    </div>
  );
};

export default StudentDashboard;
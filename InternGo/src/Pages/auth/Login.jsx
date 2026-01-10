import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient'; // Import your Supabase client
import './Login.css';
import { roles } from '../../data/userLoginUiData';

function Login() {
  const navigate = useNavigate();

  // 1. State Definitions
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // 2. Helper Functions
  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setErrors({});
    // Optional: Pre-fill demo emails if they exist in your data
    const roleData = roles.find(r => r.id === roleId);
    setFormData(prev => ({
      ...prev,
      email: roleData?.placeholderEmail || ""
    }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedRole) {
      newErrors.role = "Please select a role";
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({}); // Clear previous errors

    try {
      // 1. Authenticate with Supabase Auth (Email/Password)
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;

      // 2. Fetch User Role from Public Table to verify identity
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role')
        .eq('id', authData.user.id)
        .single();

      if (userError || !userData) {
        await supabase.auth.signOut(); // Clean up if data is missing
        throw new Error("Could not verify user details.");
      }

      // 3. Check if the selected role matches the database role
      // UPDATED: Used .toLowerCase() to ensure text-based roles match (e.g., "Student" == "student")
      const dbRole = userData.role ? userData.role.toLowerCase() : '';
      
      if (dbRole !== selectedRole) {
        // SECURITY: Log them out immediately if they are in the wrong portal
        await supabase.auth.signOut();
        throw new Error(`This account is registered as '${userData.role}', but you are trying to login as '${selectedRole}'.`);
      }

      // 4. Success Handling
      setLoginSuccess(true);
      
      // 5. Redirect based on role
      setTimeout(() => {
        if (dbRole === 'student') {
          navigate('/student/dashboard');
        } else if (dbRole === 'hr') {
          navigate('/hr/dashboard'); // Update this path when you create the HR page
        } else if (dbRole === 'admin') {
          navigate('/admin/dashboard'); // Update this path when you create the Admin page
        } else {
          navigate('/'); // Fallback
        }
      }, 1500);

    } catch (error) {
      console.error("Login failed:", error.message);
      // Display the error in the password field or a general error box
      setErrors(prev => ({
        ...prev,
        password: error.message || "Invalid login credentials"
      }));
      setIsLoading(false);
    }
  };

  const getCurrentRole = () => roles.find(r => r.id === selectedRole);

  // 3. Render
  return (
    <div className="min-h-screen w-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="md:flex">
          {/* Left Side - Role Selection */}
          <div className="md:w-2/5 bg-gradient-to-br from-gray-50 to-gray-100 p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-600">
                Select your role to continue to your portal
              </p>
            </div>

            <div className="space-y-4 mb-8">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`role-card p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${selectedRole === role.id
                      ? "selected border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300"
                    }`}
                  onClick={() => handleRoleSelect(role.id)}
                >
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${role.color} flex items-center justify-center mr-4`}>
                      <i className={`${role.icon} text-white text-xl`}></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{role.title}</h3>
                      <p className="text-sm text-gray-600">{role.description}</p>
                    </div>
                  </div>

                  {selectedRole === role.id && (
                    <div className="mt-4 fade-in">
                      <div className="flex flex-wrap gap-2">
                        {role.features.map((feature, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-white text-xs font-medium text-gray-700 rounded-full border border-gray-200"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {errors.role && (
                <div className="shake text-red-500 text-sm mt-2 flex items-center">
                  <i className="fas fa-exclamation-circle mr-2"></i>
                  {errors.role}
                </div>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start">
                <i className="fas fa-info-circle text-blue-500 mt-1 mr-3"></i>
                <div>
                  <h4 className="font-medium text-blue-800 mb-1">Need Help?</h4>
                  <p className="text-blue-600 text-sm">
                    Students: Contact your institution's IT support<br />
                    HR: Contact system administrator<br />
                    Admin: Refer to documentation portal
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="md:w-3/5 p-8 md:p-12">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedRole ? `Login as ${getCurrentRole()?.title}` : "Login"}
                </h2>
                <p className="text-gray-600">
                  {selectedRole
                    ? `Access your ${getCurrentRole()?.title.toLowerCase()} portal`
                    : "Select a role to continue"
                  }
                </p>
              </div>
            </div>

            {loginSuccess ? (
              <div className="flex flex-col items-center justify-center py-12 fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <i className="fas fa-check text-green-500 text-3xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  Login Successful!
                </h3>
                <p className="text-gray-600 text-center mb-8">
                  Redirecting to your {getCurrentRole()?.title} dashboard...
                </p>
                <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 ">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-envelope text-gray-400"></i>
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`input-focus w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.email ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder={selectedRole ? getCurrentRole()?.placeholderEmail : "Enter your email"}
                      disabled={!selectedRole}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-2 flex items-center">
                      <i className="fas fa-exclamation-circle mr-2"></i>
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <a href="#" className="text-sm text-blue-600 hover:text-blue-800 transition-colors">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-lock text-gray-400"></i>
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`input-focus w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.password ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder="Enter your password"
                      disabled={!selectedRole}
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <button
                        type="button"
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onClick={(e) => {
                          const input = e.currentTarget.parentElement.previousElementSibling;
                          input.type = input.type === "password" ? "text" : "password";
                        }}
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                    </div>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-2 flex items-center">
                      <i className="fas fa-exclamation-circle mr-2"></i>
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Remember Me & Role Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      disabled={!selectedRole}
                    />
                    <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>

                  {selectedRole && (
                    <div className="flex items-center text-sm text-gray-600">
                      <i className={`fas ${getCurrentRole()?.icon} mr-2 text-blue-500`}></i>
                      <span>Logging in as <span className="font-semibold">{getCurrentRole()?.title}</span></span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    disabled={!selectedRole || isLoading}
                    className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-300 ${!selectedRole || isLoading
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl"
                      }`}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Authenticating...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        <i className="fas fa-sign-in-alt mr-2"></i>
                        Login to Portal
                      </span>
                    )}
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200 flex justify-center flex-col items-center space-y-4">
                  <p>Don't have an account?</p>
                  
                  <Link 
                    to="/signup"
                    className="py-3 px-6 rounded-lg font-medium transition-all duration-300 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl"
                  >
                    <span className="flex items-center justify-center">
                      <i className="fas fa-user-plus mr-2"></i>
                      Sign Up
                    </span>
                  </Link>
                </div>
              </form>
            )}

            {/* Footer Links */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <div className="text-sm text-gray-600">
                  <span className="hidden md:inline">© 2024 Portal System. All rights reserved.</span>
                  <span className="md:hidden">© 2024 Portal System</span>
                </div>
                <div className="flex space-x-6">
                  <a href="#" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Privacy Policy
                  </a>
                  <a href="#" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Terms of Service
                  </a>
                  <a href="#" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      </div>
    </div>
  );
}

export default Login;
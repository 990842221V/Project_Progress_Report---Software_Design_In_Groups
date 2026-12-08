import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';
import { roles } from '../../data/userLoginUiData';

function Login() {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setErrors({});
    const roleData = roles.find(r => r.id === roleId);
    setFormData(prev => ({
      ...prev,
      email: prev.email && !roles.some(r => r.placeholderEmail === prev.email)
        ? prev.email
        : (roleData?.placeholderEmail || '')
    }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedRole) {
      newErrors.role = 'Please select a role';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const dbRole = data.user.role ? data.user.role.toLowerCase() : '';

      if (dbRole !== selectedRole.toLowerCase()) {
        throw new Error(`This account is registered as '${data.user.role}', but you are trying to login as '${selectedRole}'.`);
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setLoginSuccess(true);

      setTimeout(() => {
        if (dbRole === 'student') {
          navigate('/student/dashboard');
        } else if (dbRole === 'hr') {
          navigate('/hr/dashboard');
        } else if (dbRole === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/');
        }
      }, 1000);
    } catch (error) {
      console.error('Login failed:', error.message);
      setErrors(prev => ({
        ...prev,
        password: error.message || 'Invalid login credentials'
      }));
      setIsLoading(false);
    }
  };

  const getCurrentRole = () => roles.find(r => r.id === selectedRole);

  return (
    <div className="min-h-screen w-full gradient-bg flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="md:flex">
          <div className="md:w-2/5 bg-gradient-to-br from-gray-50 to-gray-100 p-8 md:p-10">
            <div className="flex items-center space-x-3 mb-6">
              <img src="/logo.svg" alt="InternGo" className="w-10 h-10 object-contain" />
              <span className="text-2xl font-bold text-gray-800">InternGo</span>
            </div>

            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h1>
              <p className="text-gray-600">Select your role to continue to your portal</p>
            </div>

            <div className="space-y-4 mb-6">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`role-card p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                    selectedRole === role.id
                      ? 'selected border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                  onClick={() => handleRoleSelect(role.id)}
                >
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${role.color} flex items-center justify-center mr-4 flex-shrink-0`}>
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
                    Students: Contact your institution&apos;s IT support<br />
                    HR: Contact system administrator<br />
                    Admin: Refer to admin operations portal
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {selectedRole ? `Login as ${getCurrentRole()?.title}` : 'Login'}
                  </h2>
                  <p className="text-gray-600">
                    {selectedRole
                      ? `Access your ${getCurrentRole()?.title.toLowerCase()} portal`
                      : 'Select a role on the left to continue'}
                  </p>
                </div>
              </div>

              {loginSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 fade-in">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <i className="fas fa-check text-green-500 text-3xl"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Login Successful!</h3>
                  <p className="text-gray-600 text-center mb-8">
                    Redirecting to your {getCurrentRole()?.title} dashboard...
                  </p>
                  <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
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
                        className={`input-focus w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder={selectedRole ? getCurrentRole()?.placeholderEmail : 'Enter your email'}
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

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">Password</label>
                      <button
                        type="button"
                        onClick={() => setShowForgotInfo(!showForgotInfo)}
                        className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                    {showForgotInfo && (
                      <div className="mb-3 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                        Please contact your institution or system administrator to reset a forgotten password, or update it inside Settings once signed in.
                      </div>
                    )}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i className="fas fa-lock text-gray-400"></i>
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`input-focus w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                          errors.password ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter your password"
                        disabled={!selectedRole}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <button
                          type="button"
                          className="text-gray-400 hover:text-gray-600 focus:outline-none"
                          onClick={() => setShowPassword(prev => !prev)}
                          aria-label="Toggle password visibility"
                        >
                          <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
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
                        <i className={`${getCurrentRole()?.icon} mr-2 text-blue-500`}></i>
                        <span>
                          Logging in as <span className="font-semibold">{getCurrentRole()?.title}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-4 pt-2">
                    <button
                      type="submit"
                      disabled={!selectedRole || isLoading}
                      className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-300 ${
                        !selectedRole || isLoading
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl'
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

                  <div className="mt-6 pt-6 border-t border-gray-200 flex justify-center flex-col items-center space-y-3">
                    <p className="text-gray-600 text-sm">Don&apos;t have an account?</p>
                    <Link
                      to="/signup"
                      className="py-2.5 px-6 rounded-lg font-medium transition-all duration-300 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow hover:shadow-md"
                    >
                      <span className="flex items-center justify-center">
                        <i className="fas fa-user-plus mr-2"></i>
                        Create Account
                      </span>
                    </Link>
                  </div>
                </form>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                <div className="text-sm text-gray-600">© 2026 InternGo Portal System. All rights reserved.</div>
                <div className="flex space-x-6 text-sm text-gray-500">
                  <span>Student</span>
                  <span>HR</span>
                  <span>Admin</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

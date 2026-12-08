import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';
import { roles } from '../../data/userLoginUiData';

function SignUp() {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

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
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!selectedRole) newErrors.role = 'Please select a role';
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';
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

    try {
      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: selectedRole.toLowerCase()
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSignUpSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error) {
      console.error('Registration Error:', error.message);
      setErrors(prev => ({ ...prev, email: error.message }));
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
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Join InternGo</h1>
              <p className="text-gray-600">Select your role to create your account</p>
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
                </div>
              ))}
              {errors.role && <div className="text-red-500 text-sm mt-2">{errors.role}</div>}
            </div>
          </div>

          <div className="md:w-3/5 p-8 md:p-12">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedRole ? `Register as ${getCurrentRole()?.title}` : 'Create Account'}
              </h2>
              <p className="text-gray-600">
                {selectedRole
                  ? `Set up your ${getCurrentRole()?.title.toLowerCase()} account`
                  : 'Choose your role on the left to get started'}
              </p>
            </div>

            {signUpSuccess ? (
              <div className="flex flex-col items-center justify-center py-12 fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <i className="fas fa-check text-green-500 text-3xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Account Created!</h3>
                <p className="text-gray-600 text-center mt-2">Redirecting to login...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="John Doe"
                    disabled={!selectedRole}
                  />
                  {errors.fullName && <p className="text-red-500 text-sm mt-2">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={selectedRole ? getCurrentRole()?.placeholderEmail : 'you@example.com'}
                    disabled={!selectedRole}
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-2">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Minimum 6 characters"
                      disabled={!selectedRole}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      aria-label="Toggle password visibility"
                    >
                      <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-sm mt-2">{errors.password}</p>}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={!selectedRole || isLoading}
                    className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-all ${
                      !selectedRole || isLoading
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 shadow-lg'
                    }`}
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200 flex justify-center items-center">
                  <p className="text-gray-600 mr-2">Already have an account?</p>
                  <Link to="/login" className="text-blue-600 font-medium hover:text-blue-800">
                    Login here
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUp;

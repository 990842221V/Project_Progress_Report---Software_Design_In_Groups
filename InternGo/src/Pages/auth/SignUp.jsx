import { useState, useEffect } from 'react'; // Added useEffect for testing
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient'; 
import './Login.css'; 
import { roles } from '../../data/userLoginUiData';

function SignUp() {
  const navigate = useNavigate();

  // --- DEBUGGING: Check connection immediately on load ---
  useEffect(() => {
    console.log("--------------------------------------");
    console.log("DEBUG: SignUp Page Loaded");
    console.log("DEBUG: Supabase Client Status:", supabase ? "Active" : "MISSING/UNDEFINED");
    if (supabase) {
      console.log("DEBUG: Supabase Key check:", supabase.supabaseKey ? "Key Found (Hidden)" : "NO KEY FOUND");
      console.log("DEBUG: Supabase URL check:", supabase.supabaseUrl ? supabase.supabaseUrl : "NO URL FOUND");
    }
    console.log("--------------------------------------");
  }, []);
  // -----------------------------------------------------

  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setErrors({});
    const roleData = roles.find(r => r.id === roleId);
    setFormData(prev => ({
      ...prev,
      email: roleData?.placeholderEmail || ""
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!selectedRole) newErrors.role = "Please select a role";
    if (!formData.fullName.trim()) newErrors.fullName = "Full Name is required";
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
    console.log("1. Submit button clicked"); 

    if (!validateForm()) {
      console.log("2. Form validation failed"); 
      return;
    }
    
    console.log("3. Validation passed. Attempting Supabase signup...");
    console.log("   - Email:", formData.email);
    console.log("   - Role:", selectedRole);
    
    setIsLoading(true);

    try {
      // 4. SUPABASE SIGN UP LOGIC
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            role: selectedRole,
            full_name: formData.fullName
          }
        }
      });

      console.log("4. Supabase Response Recieved"); 
      
      if (error) {
          console.error("5. Supabase ERROR returned:", error);
          throw error;
      }
      
      console.log("6. Supabase SUCCESS data:", data);

      setSignUpSuccess(true);
      
      setTimeout(() => {
        if (!data.session) {
           alert("Signup successful! Please check your email to confirm your account.");
           navigate('/login');
        } else {
           navigate('/student/dashboard');
        }
      }, 2000);

    } catch (error) {
      console.error("7. CATCH BLOCK ERROR:", error.message);
      setErrors(prev => ({
        ...prev,
        email: error.message 
      }));
      setIsLoading(false);
    }
  };

  const getCurrentRole = () => roles.find(r => r.id === selectedRole);

  return (
    <div className="min-h-screen w-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="md:flex">
          {/* Left Side - Role Selection */}
          <div className="md:w-2/5 bg-gradient-to-br from-gray-50 to-gray-100 p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Join InternGo
              </h1>
              <p className="text-gray-600">
                Select your role to create your account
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
                </div>
              ))}
               {errors.role && <div className="text-red-500 text-sm mt-2">{errors.role}</div>}
            </div>
          </div>

          {/* Right Side - Sign Up Form */}
          <div className="md:w-3/5 p-8 md:p-12">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedRole ? `Register as ${getCurrentRole()?.title}` : "Create Account"}
              </h2>
            </div>

            {signUpSuccess ? (
              <div className="flex flex-col items-center justify-center py-12 fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <i className="fas fa-check text-green-500 text-3xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Account Created!</h3>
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
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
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
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={!selectedRole}
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-2">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={!selectedRole}
                  />
                  {errors.password && <p className="text-red-500 text-sm mt-2">{errors.password}</p>}
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={!selectedRole || isLoading}
                    className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-all ${!selectedRole || isLoading ? "bg-gray-300" : "bg-blue-600 hover:bg-blue-700"}`}
                  >
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </button>
                </div>

                 <div className="mt-8 pt-6 border-t border-gray-200 flex justify-center items-center">
                  <p className="text-gray-600 mr-2">Already have an account?</p>
                  <Link to="/login" className="text-blue-600 font-medium hover:text-blue-800">Login here</Link>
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
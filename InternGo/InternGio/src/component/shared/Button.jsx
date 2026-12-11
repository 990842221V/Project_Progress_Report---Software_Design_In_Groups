import React from 'react';

const Button = ({ children, variant = 'primary', size = 'medium', className = '', icon, ...props }) => {
  const baseClasses = 'rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-primary';
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-accent',
    secondary: 'bg-secondary text-white hover:bg-accent',
    light: 'bg-white text-primary hover:bg-gray-100',
    outline: 'border border-primary text-primary hover:bg-blue-50',
    danger: 'border border-red-500 text-red-500 hover:bg-red-50',
    ghost: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
    success: 'border border-green-500 text-green-500 hover:bg-green-50'
  };
  
  const sizes = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-sm',
    large: 'px-6 py-3 text-base'
  };
  
  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className} inline-flex items-center justify-center`}
      {...props}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
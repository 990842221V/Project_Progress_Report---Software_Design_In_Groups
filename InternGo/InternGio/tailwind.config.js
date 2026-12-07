export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 1. Fixes the white sidebar (adds the dark blue color)
      colors: {
        primary: "#2563eb",
        secondary: "#3b82f6",
        accent: "#1d4ed8",
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
        "sidebar-bg": "#1e293b",
        "sidebar-hover": "#334155",
        "card-bg": "#f8fafc"
      },
      // 2. Fixes the fonts
      fontFamily: {
        'inter': ['Inter', 'sans-serif']
      },
      // 3. Fixes the sidebar width (makes it 280px instead of 0)
      spacing: {
        'sidebar': '280px',
        'sidebar-collapsed': '80px',
      },
      // 4. FIXES THE OVERLAP (pushes main content to the right)
      margin: {
        'sidebar': '280px',
        'sidebar-collapsed': '80px',
      }
    },
  },
  plugins: [],
}
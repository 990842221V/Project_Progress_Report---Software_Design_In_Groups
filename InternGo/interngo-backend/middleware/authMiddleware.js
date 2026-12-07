const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // Get the token from the request headers
  const token = req.header('Authorization');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    // Remove 'Bearer ' if the frontend sends it that way
    const tokenString = token.replace('Bearer ', '');
    
    // Verify the token using your secret key
    const verified = jwt.verify(tokenString, process.env.JWT_SECRET);
    
    // Attach the user's details (like ID and Role) to the request so controllers can use it
    req.user = verified; 
    next(); // Pass control to the next function
  } catch (error) {
    res.status(400).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = verifyToken;
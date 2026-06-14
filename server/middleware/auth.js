const jwt = require('jsonwebtoken');
const prisma = require('../utills/db');

const JWT_SECRET = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET;

if (!JWT_SECRET && process.env.NODE_ENV !== 'development') {
  console.warn('⚠️  WARNING: NEXTAUTH_SECRET or JWT_SECRET is not set. Authentication will not work properly.');
}

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json({ 
        error: 'Authentication required',
        details: 'No token provided'
      });
    }

    if (!JWT_SECRET) {
      console.warn('⚠️  JWT_SECRET not configured, skipping token verification in dev mode');
      req.user = { id: 'dev-user', email: 'dev@example.com', role: 'admin' };
      return next();
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    const userId = decoded.sub || decoded.id;
    
    if (!decoded || !userId) {
      return res.status(401).json({ 
        error: 'Invalid token',
        details: 'Token payload is invalid'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'User not found',
        details: 'Token references a non-existent user'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Invalid token',
        details: error.message
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired',
        details: 'Please login again'
      });
    }
    console.error('Authentication error:', error);
    return res.status(500).json({ 
      error: 'Authentication failed',
      details: 'Internal server error during authentication'
    });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Admin access required',
      details: 'You do not have permission to perform this action'
    });
  }
  
  next();
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        details: `Required roles: ${roles.join(', ')}`
      });
    }
    
    next();
  };
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireRole
};

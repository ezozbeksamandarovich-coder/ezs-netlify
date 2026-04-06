import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function authenticateToken(req, res, next) {
  // Try to get token from Authorization header
  let token = req.headers['authorization']?.split(' ')[1];
  
  // Fallback to cookie
  if (!token && req.cookies?.['auth-token']) {
    token = req.cookies['auth-token'];
  }

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.userId = decoded.userId;
  req.token = token;
  next();
}

export function optionalAuthToken(req, res, next) {
  let token = req.headers['authorization']?.split(' ')[1];
  
  if (!token && req.cookies?.['auth-token']) {
    token = req.cookies['auth-token'];
  }

  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      req.userId = decoded.userId;
      req.token = token;
    }
  }

  next();
}

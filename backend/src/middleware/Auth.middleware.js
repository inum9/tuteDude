// src/middleware/Auth.middleware.js
import { ApiError } from "../utils/ApiError.js";
import User from "../models/user.model.js"; // Fixed import path
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = async (req, res, next) => {
  try {
    let token = null;

    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      const parts = auth.split(' ');
      if (parts.length === 2) token = parts[1]; // FIXED: index 1, not 2
    }

    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: token missing' });
    }

    if (token.split('.').length !== 3) {
      return res.status(401).json({ message: 'Unauthorized: token malformed' });
    }

    if (!process.env.ACCESS_TOKEN_SECRET) {
      return res.status(500).json({ message: 'Server misconfigured: ACCESS_TOKEN_SECRET missing' });
    }

    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
    // Ensure payload has required fields
    if (!payload._id || !payload.role) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }
    
    req.user = payload;
    return next();
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return res.status(401).json({ message: 'Unauthorized: invalid or malformed token' });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'User not authenticated' });
  }
  if (!req.user.role || req.user.role !== role) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  return next();
};

import express from 'express';
import {
  getAuthConfig,
  getCurrentSession,
  handleGoogleCallback,
  handleGoogleIdTokenLogin,
  logoutSession,
  startGoogleLogin,
  verifyAdminSession,
} from '../controllers/auth.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  adminVerifyLimiter,
  authEndpointLimiter,
} from '../middleware/security.js';

const router = express.Router();

router.get('/config', getAuthConfig);
router.get('/google/login', authEndpointLimiter, startGoogleLogin);
router.get('/google/callback', authEndpointLimiter, handleGoogleCallback);
router.post('/google', authEndpointLimiter, handleGoogleIdTokenLogin);
router.get('/me', authEndpointLimiter, optionalAuth, getCurrentSession);
router.post('/admin/verify', adminVerifyLimiter, requireAuth, verifyAdminSession);
router.post('/logout', authEndpointLimiter, optionalAuth, logoutSession);

export default router;

const express = require('express');
const router = express.Router();
const { register, login, logout, getProfile, updateProfile } = require('../controllers/Auth.controller');
const { authenticate } = require('../middleware/Auth.middleware');
const { upload, validateProfileImage } = require('../middleware/Upload.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, upload.single('profileImage'), validateProfileImage, updateProfile);

module.exports = router;
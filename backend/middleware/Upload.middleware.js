const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = './uploads/profile-images';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `profile-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only .jpg, .jpeg, and .png files are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 // 1MB limit
  },
  fileFilter: fileFilter
});

// Image validation middleware
const validateProfileImage = (req, res, next) => {
  if (!req.file) {
    return next();
  }

  // Check dimensions (500x500)
  const sharp = require('sharp');
  sharp(req.file.path)
    .metadata()
    .then(metadata => {
      if (metadata.width !== 500 || metadata.height !== 500) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ 
          message: 'Image must be exactly 500x500 pixels' 
        });
      }
      next();
    })
    .catch(err => {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ message: 'Invalid image file' });
    });
};

module.exports = { upload, validateProfileImage };
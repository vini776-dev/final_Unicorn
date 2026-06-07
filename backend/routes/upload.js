const express    = require('express');
const router     = express.Router();
const multer     = require('multer');
const cloudinary = require('../config/cloudinary');
const asyncHandler = require('express-async-handler');
const { protect, authorize } = require('../middleware/auth');

// ── Multer: store in memory, then upload to Cloudinary ──
const storage = multer.memoryStorage();
const upload  = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed.'), false);
  },
});

// ── Upload to Cloudinary helper ──
const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, transformation: [{ width: 1200, quality: 'auto', fetch_format: 'auto' }] },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// ── @route  POST /api/upload/images
// ── @desc   Upload 1–5 property images to Cloudinary
// ── @access Agent, Admin
router.post('/images', protect, authorize('agent', 'admin'),
  upload.array('images', 5),
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      res.status(400); throw new Error('No images provided.');
    }

    const uploads = await Promise.all(
      req.files.map(file =>
        uploadToCloudinary(file.buffer, 'unicorn-vista-realty/properties')
      )
    );

    const images = uploads.map(r => ({
      url:      r.secure_url,
      publicId: r.public_id,
    }));

    res.json({ success: true, images });
  })
);

// ── @route  DELETE /api/upload/image/:publicId
// ── @desc   Delete image from Cloudinary
// ── @access Agent, Admin
router.delete('/image/:publicId', protect, authorize('agent', 'admin'),
  asyncHandler(async (req, res) => {
    const publicId = decodeURIComponent(req.params.publicId);
    await cloudinary.uploader.destroy(publicId);
    res.json({ success: true, message: 'Image deleted.' });
  })
);

module.exports = router;

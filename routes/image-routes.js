const express = require('express');
const authMiddleware = require('../middleware/auth-middleware');
const adminMiddleware = require('../middleware/admin-middleware');
const uploadMiddleware = require('../middleware/upload-middleware');
const { uploadImageController, fetchImagesController, deleteImageController } = require('../controllers/image-controller');


const router = express.Router();


// Upload the image
router.post('/upload', authMiddleware, adminMiddleware, uploadMiddleware.single('image'), uploadImageController, (req, res) => {

});

router.get('/images', authMiddleware, fetchImagesController);

// Delete image route
router.delete('/delete-image/:id', authMiddleware, adminMiddleware, deleteImageController);


module.exports = router;
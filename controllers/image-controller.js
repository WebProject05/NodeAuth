const Image = require('../models/Image');
const { uploadToCloudinary } = require('../helpers/cloudinary-helpers');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');

const uploadImageController = async (req, res) => {
    try {
        //  Checking if the file is missing in the request object or not
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "File is required. Try uploading a file..."
            })
        }

        // Uploading the file to the cloudinary
        const { url, publicId } = await uploadToCloudinary(req.file.path);

        // Store the image url and public id with the uploaded user id
        const newImage = new Image({
            url,
            publicId,
            uploadedBy: req.userInfo.userId
        })

        // Saving the changes to the database
        await newImage.save();

        // deleting the file from the local system after pushing the image to the db
        fs.unlinkSync(req.file.path);


        res.status(201).json({
            success: true,
            message: "Image/File uploaded successfully",
            image: newImage
        });

    } catch (e) {
        console.log("Error in image/file uploading", e);
        res.status(500).json({
            success: false,
            message: "Image/file upload has failed. Please try later."
        });
    }
}


const fetchImagesController = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        const totalImages = await Image.countDocuments();
        const totalPages = Math.ceil(totalImages / limit);

        const sortObj = {};
        sortObj[sortBy] = sortOrder;
        const images = await Image.find().sort(sortObj).skip(skip).limit(limit);

        if (images) {
            res.status(200).json({
                success: true,
                currentPage: page,
                totalPages: totalPages,
                totalImages: totalImages,
                data: images
            })
        }
    } catch (e) {
        console.log("Error in fetching the images:", e);
        res.status(500).json({
            success: false,
            message: "Failed to fetch the iamges."
        })
    }
};


const deleteImageController = async (req, res) => {
    try {
        const currentImageId = req.params.id;
        const userId = req.userInfo.userId;

        const image = await Image.findById(currentImageId);

        if (!image) {
            return res.status(404).json({
                success: false,
                message: "Image not found"
            });
        }

        // Checking if the current image is uploaded by the user who is trying to delete it.
        if (image.uploadedBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete the image"
            })
        }

        // Delete this image first from the cloudinary storage
        await cloudinary.uploader.destroy(image.publicId);

        // Now deleting this image from mongodb
        await Image.findByIdAndDelete(currentImageId);

        res.status(200).json({
            success: true,
            message: "Image deleted successfully"
        })
    } catch (e) {
        console.log("Error in deleting image:", e);
        res.status(500).json({
            success: true,
            message: "Something went wrong. Please try again"
        })
    }
}

module.exports = {
    uploadImageController,
    fetchImagesController,
    deleteImageController
}

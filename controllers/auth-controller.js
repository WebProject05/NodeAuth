const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// Registration of the user

const registerUser = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        // If the user is already existant in the db then inform the user
        const checkExistingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (checkExistingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists with the details provided"
            })
        }

        // Hashing the password beforing storing in the db
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Creating a new user and saving in the db
        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role: role || 'user'
        });

        await newUser.save();

        if (newUser) {
            res.status(201).json({
                success: true,
                message: "User registered Successfully"
            });
        } else {
            res.status(400).json({
                success: false,
                message: "Unable to register the user. Please try later."
            })
        }

    } catch (e) {
        console.log("Error:", e);
        res.status(500).json({
            success: false,
            message: "Something went wrong. Please try later..."
        })
    }
}


// Loggin the user
const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        // Checking if the current user exists in the db or not
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid Credentials or User does not exist"
            })
        }

        // Checking if the given passwords hash is correct or not
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                success: false,
                message: "Wrong Password. Try Again."
            });
        }

        // Create the JWT Bearer Token to store the state of the user
        const accessToken = jwt.sign({
            userId: user._id,
            username: user.username,
            role: user.role
        }, process.env.JWT_SECRET_KEY, {
            expiresIn: '15m'
        })

        res.status(200).json({
            success: true,
            message: "Logged in Successfully",
            accessToken
        })

    } catch (e) {
        res.status(500).json({
            success: false,
            message: "Something went wrong. Please try later"
        })
    }
}


const changePassword = async (req, res) => {
    try {
        const userId = req.userInfo.userId;

        // Extract the old and the new password
        const { oldPassword, newPassword } = req.body;

        const currentUser = await User.findById(userId);

        if (!currentUser) {
            return res.status(400).json({
                success: false,
                message: "User not found. Please try again with valid credentials."
            })
        }

        const isPasswordMatch = await bcrypt.compare(oldPassword, currentUser.password);

        if (!isPasswordMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid Password. Please try with correct password."
            })

        }

        // Hashing the new password to store in the database
        const salt = await bcrypt.genSalt(10);
        const newHashedPass = await bcrypt.hash(newPassword, salt);

        // Updating the password related to the user
        currentUser.password = newHashedPass;
        await currentUser.save();

        res.status(200).json({
            success: true,
            message: "Password updated successfully!"
        })
    } catch (e) {
        console.log("Error in changing the password:", e);
        res.status(500).json({
            success: false,
            message: "Something went wrong! Please try later..."
        });
    }
}

module.exports = { loginUser, registerUser, changePassword };
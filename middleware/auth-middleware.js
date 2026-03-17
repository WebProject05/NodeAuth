const jwt = require('jsonwebtoken');


const authMiddleware = (req, res, next) => {
    console.log("Auth Middleware is called...");

    // Accessing the bearer token for verifying
    const authHeader = req.headers['authorization'];
    console.log(authHeader);

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please Login in to continue."
        })
    }

    // Decoding the information which is inside the token
    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
        console.log("Decoded Token:", decodedToken);

        req.userInfo = decodedToken;
        next();
    } catch (e) {
        console.log("Error in authMiddleware:", e);
        return res.status(500).json({
            success: false,
            message: "Something went wrong with logging."
        })
    }

}


module.exports = authMiddleware;
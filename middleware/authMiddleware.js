import jwt from "jsonwebtoken";
console.log("AUTH MIDDLEWARE FILE LOADED");

console.log(" AUTH FILE LOADED");

const authMiddleware = (req, res, next) => {
       console.log("AUTH MIDDLEWARE RUNNING");


    try {
     

        const authHeader = req.headers.authorization;

        console.log("AUTH HEADER:", authHeader);

        if (!authHeader) {
            return res.status(401).json({
                message: "No token provided"
            });
        }

        const parts = authHeader.split(" ");

        if (parts.length !== 2 || parts[0] !== "Bearer") {
            return res.status(401).json({
                message: "Invalid authorization format"
            });
        }

        const token = parts[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log("DECODED USER:", decoded);

        req.user = decoded;

        next();

    } catch (error) {
        console.log("JWT ERROR:", error.message);

        return res.status(401).json({
            message: "Invalid token"
        });
    }
};

export default authMiddleware;
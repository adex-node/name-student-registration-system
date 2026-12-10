const adminMiddleware = (req, res, next) => {
    console.log("ADMIN MIDDLEWARE RUNNING");
    if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
        message: "Access denied. Admin only."
    });
}

    next();
};

export default adminMiddleware;
const errorMiddleware = (err, req, res, next) => {
    console.log("CUSTOM ERROR MIDDLEWARE CALLED");

    let statusCode = 500;

    if (err.name === "ValidationError") {
        statusCode = 400;
    }

    res.status(statusCode).json({
        success: false,
        message: err.message
    });
};

export default errorMiddleware;
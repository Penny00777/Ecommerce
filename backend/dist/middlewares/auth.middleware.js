"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const errors_1 = require("../utils/errors");
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new errors_1.AppError("Access token required", 401);
        }
        const token = authHeader.split(" ")[1];
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        if (error.name === "TokenExpiredError") {
            return (0, errors_1.handleError)(new errors_1.AppError("Access token expired", 401), res);
        }
        (0, errors_1.handleError)(new errors_1.AppError("Invalid or expired access token", 401), res);
    }
};
exports.authenticate = authenticate;
const authorize = (roles) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                throw new errors_1.AppError("Unauthorized", 401);
            }
            if (!roles.includes(req.user.role)) {
                throw new errors_1.AppError("Forbidden: Insufficient permissions", 403);
            }
            next();
        }
        catch (error) {
            (0, errors_1.handleError)(error, res);
        }
    };
};
exports.authorize = authorize;

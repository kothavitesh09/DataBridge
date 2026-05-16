import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User as userModel } from '../models/user/user.model.js';

const oAuthClient = new OAuth2Client(
  config.GOOGLE_CLIENT_ID,
  config.GOOGLE_CLIENT_SECRET,
);

const verifyGoogleToken = async (token) => {
    if (!token) {
        const error = new Error("Google token not found");
        error.statusCode = 400;
        throw error;
    }

    const ticket = await oAuthClient.verifyIdToken({
        idToken: token,
        audience: config.GOOGLE_CLIENT_ID
    });

    return ticket.getPayload();
};

const createTokenAndSendUser = (res, user, message) => {
    const userToken = jwt.sign(
        { id: user._id, role: user.role },
        config.JWT_SECRET,
        { expiresIn: "7d" }
    );

    res.cookie("jwt", userToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax"
    });

    return res.status(200).json({
        status: "SUCCESS",
        message,
        data: {
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: userToken
        }
    });
};

export const createAccountWithGoogle = async (req, res) => {
    try {
        const { token, role } = req.body;
        const allowedRoles = ["field-worker", "admin"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                status: "BAD_REQUEST",
                message: "Please select a valid role"
            });
        }

        const payload = await verifyGoogleToken(token);
        const {
            sub: googleId,
            email,
            name,
            picture,
            given_name: firstName,
            family_name: lastName
        } = payload;
        const normalizedEmail = email.toLowerCase();

        const existingUser = await userModel.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                status: "CONFLICT",
                message: "Account already exists. Please login."
            });
        }

        const user = await userModel.create({
            name: name || `${firstName || ""} ${lastName || ""}`.trim(),
            email: normalizedEmail,
            avatar: picture,
            googleId,
            authProvider: "google",
            role
        });

        return createTokenAndSendUser(res, user, "Account created successfully!");
    } catch (error) {
        console.error("Error in createAccountWithGoogle", error.message);
        return res.status(error.statusCode || 500).json({
            status: "ERROR",
            message: error.statusCode ? error.message : "Something went wrong while creating account"
        });
    }
};

export const loginWithGoogle = async (req, res) => {
    try {
        const { token } = req.body;
        const payload = await verifyGoogleToken(token);
        const normalizedEmail = payload.email.toLowerCase();

        const user = await userModel.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({
                status: "NOT_FOUND",
                message: "Account not found. Please create an account first."
            });
        }

        return createTokenAndSendUser(res, user, "Login Successfully!");
    } catch (error) {
        console.error("Error in loginWithGoogle", error.message);
        return res.status(error.statusCode || 500).json({
            status: "ERROR",
            message: error.statusCode ? error.message : "Something went wrong while logging in"
        });
    }
};

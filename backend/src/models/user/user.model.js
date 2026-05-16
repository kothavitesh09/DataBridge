import { Schema, model } from "mongoose";

const userSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    avatar: {
        type: String,
        default: 'https://avatar.iran.liara.run/public'
    },
    googleId: {
        type: String,
        default: ""
    },
    authProvider: {
        type: String,
        default: "google"
    },
    role: {
        type: String,
        enum: ["field-worker", "admin"],
        required: true
    }
    
}, { timestamps: true })


export const User =  model('user', userSchema);


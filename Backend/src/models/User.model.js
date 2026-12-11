
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        select: false
    },

    role: {
        type: String,
        enum: ['admin', 'manager', 'employee'],
        default: 'employee'
    },

    isActive: {
        type: Boolean,
        default: true
    },

    invitationToken: {
        type: String,
        default: null,
        select: false
    },

    invitationExpires: {
        type: Date,
        default: null,
        select: false
    },

    isInvitationAccepted: {
        type: Boolean,
        default: false
    },
    refreshToken: {
    type: String,
    default: null,
    select: false
},
tokenVersion: {
  type: Number,
  default: 0
},
    resetPasswordToken: {
        type: String,
        default: null,
        select: false
    },
    resetPasswordExpires: {
        type: Date,
        default: null,
        select: false
    }

}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;

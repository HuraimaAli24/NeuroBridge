const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254
    },

    passwordHash: {
        type: String,
        required: true,
        select: false
    },

    onboardingStatus: {
        type: String,
        enum: ['pending', 'completed', 'skipped'],
        default: 'pending'
    }

}, {
    timestamps: true,
    collection: 'users'
});

userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('User', userSchema);
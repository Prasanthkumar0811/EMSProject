import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    employeeId: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        min: 18
    },

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },

    designation: {
        type: String,
        required: true,
        trim: true
    },

    salary: {
        type: Number,
        min: 0
    },

    joiningDate: {
        type: Date,
        default: Date.now
    },

    profileImage: {
        type: String,
        default: null
    }

}, {
    timestamps: true
});

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
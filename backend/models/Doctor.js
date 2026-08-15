const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        department: {
            type: String,
            required: true
        },

        specialty: {
            type: String,
            required: true
        },

        qualification: {
            type: String,
            required: true
        },

        experience: {
            type: Number,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        rating: {
            type: Number,
            default: 0
        },

        fee: {
            type: Number,
            default: 0
        },

        languages: {
            type: [String],
            default: []
        },

        image: {
            type: String,
            default: ""
        },

        bio: {
            type: String,
            default: ""
        },

        availability: {
            days: {
                type: [String],
                default: []
            },

            slots: {
                type: [String],
                default: []
            }
        },

        available: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Doctor", doctorSchema);
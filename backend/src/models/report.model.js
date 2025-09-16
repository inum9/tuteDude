// models/Report.js

import mongoose from 'mongoose';

// Sub-schema for individual events within a report.
const eventSchema = new mongoose.Schema({
    // Type of event, e.g., 'focus_lost', 'phone_detected'.
    type: {
        type: String,
        required: true,
        trim: true
    },
    // Unix timestamp of when the event occurred.
    timestamp: {
        type: Number,
        required: true
    },
    // Optional description for the event.
    description: {
        type: String
    }
}, { _id: false }); // Prevents an _id from being added to each event in the array.

// Main schema for the entire proctoring report.
const reportSchema = new mongoose.Schema({
    // Array of event sub-documents.
    events: [eventSchema],
}, {
    // Automatically adds `createdAt` and `updatedAt` timestamps.
    timestamps: true
});

// The Mongoose model for a report.
const Report = mongoose.model('Report', reportSchema);

export default Report;
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js ";
import { ApiResponse } from "../utils/ApiResponse.js";
import Report from "../models/report.model.js";
 
const submitReport= asyncHandler(async(req,res)=>{
   const { events } = req.body;

    if (!events || !Array.isArray(events)) {
        return res.status(400).json({ message: 'Invalid events data' });
    }

    const newReport = await Report.create({ events });

    res.status(201).json({
        message: 'Report submitted successfully!',
        reportId: newReport._id
    });
});
const getReportById = asyncHandler(async (req, res) => {
    const report = await Report.findById(req.params.id);

    if (!report) {
        return res.status(404).json({ message: 'Report not found' });
    }

    res.status(200).json(report);
});

// Controller function to get all reports
const getAllReports = asyncHandler(async (req, res) => {
    const reports = await Report.find().sort({ createdAt: -1 });

    res.status(200).json(reports);
});

export {submitReport,getAllReports,getReportById}
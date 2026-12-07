import { validationResult } from "express-validator"
import { browseJobs, companyJobs, createJob, deleteCompanyJob, findJob, findjobs, updateCompanyJob } from "../services/job.service.js"
import { getCompanyProfile } from "../services/companies.service.js"

const newJob = async (req, res) => {

    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        })
    }
    const { title, description, requirements, location, salary_range, job_type, category } = req.body

    try {
        const company = await getCompanyProfile(req.user._id)
        if (!company) {
            return res.status(404).json({
                success: false,
                message: "❌Please fill the company profile first"
            })
        }
        const job = await createJob({ company_id: company._id, title, description, requirements, location, salary_range, job_type, category })
        console.log(job)

        return res.status(job ? 201 : 404).json({
            success: job ? true : false,
            message: job ? "Job create successfully" : 'Company not register',
            data: job ? job : null
        })
    } catch (error) {
        console.log(error)
        if (error instanceof Error) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({
                    success: false,
                    message: error.message,
                })
            }
        }
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

async function getAllJobs(req, res) {
    try {
        return res.status(200).json({
            success: true,
            message: "Jobs fetch successfully",
            data: await findjobs()
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

async function browseAllJobs(req, res) {
    try {
        const result = await browseJobs(req.query)
        return res.status(200).json({
            success: true,
            message: "Jobs fetch successfully",
            data: result.jobs,
            pagination: result.pagination
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

async function getJob(req, res) {
    const _id = req.params.id;
    try {
        const job = await findJob(_id);
        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
                data: null
            })
        }
        return res.status(200).json({
            success: true,
            message: "Job fetched successfully",
            data: job
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

async function activeJobs(req, res) {
    const company_id = req.params?.company_id;
    if (!company_id) {
        return res.status(400).json({
            success: false,
            message: "Company ID not found, Please fill the profile"
        })
    }
    try {
        const active = await companyJobs(company_id)
        return res.status(200).json({
            success: true,
            message: active.length > 0 ? 'Company jobs fetch successfully' : 'NO JOBS POST YET.',
            data: active
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

async function updateJob(req, res) {
    try {
        const company = await getCompanyProfile(req.user._id)
        if (!company) {
            return res.status(404).json({ success: false, message: "Company profile not found" })
        }
        const allowed = ['title', 'description', 'requirements', 'location', 'salary_range', 'job_type', 'category', 'status']
        const updates = {}
        for (const key of allowed) {
            if (req.body[key] !== undefined) updates[key] = req.body[key]
        }
        const updated = await updateCompanyJob(req.params.id, company._id, updates)
        if (!updated) {
            return res.status(404).json({ success: false, message: "Job not found" })
        }
        return res.status(200).json({ success: true, message: "Job updated successfully", data: updated })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

async function deleteJob(req, res) {
    try {
        const company = await getCompanyProfile(req.user._id)
        if (!company) {
            return res.status(404).json({ success: false, message: "Company profile not found" })
        }
        const deleted = await deleteCompanyJob(req.params.id, company._id)
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Job not found" })
        }
        return res.status(200).json({ success: true, message: "Job deleted successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

export default { newJob, getAllJobs, browseAllJobs, getJob, activeJobs, updateJob, deleteJob }
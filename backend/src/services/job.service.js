import mongoose from "mongoose"
import Companies from "../models/companies.model.js"
import Job from "../models/job.model.js"

export const createJob = async ({ company_id, title, description, requirements, location, salary_range, job_type, category }) => {

    console.log(company_id, title, description, requirements, location, salary_range, job_type, category)
    if (!company_id || !title || !description || !requirements || !location || !salary_range || !job_type || !category) {
        throw new Error("All fields are required")
    }

    const companyExist = await Companies.findById(company_id)
    if (companyExist) {
        const job = await Job.create({
            company_id,
            title,
            description,
            requirements,
            location,
            salary_range,
            job_type,
            category
        })

        return job
    }

    return null
}


export const findjobs = async () => {
    return await Job.aggregate([{
        $match: { status: 'active' }
    }, {
        $lookup: {
            from: "companies",
            localField: 'company_id',
            foreignField: '_id',
            as: "company_detail"
        }
    }, {
        $unwind: "$company_detail"
    }, {
        $sort: { createdAt: -1 }
    }]).limit(6)
}

export const browseJobs = async (query = {}) => {
    const match = { status: 'active' };

    if (query.category && query.category !== 'all') {
        const cat = String(query.category).trim().toLowerCase();
        if (cat === 'education') {
            match.category = { $in: ['education', 'eduction'] };
        } else if (cat === 'healthcare') {
            match.category = { $in: ['healthcare', 'headlthcare'] };
        } else {
            match.category = { $regex: new RegExp(cat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') };
        }
    }

    if (query.job_type && query.job_type !== 'all') {
        match.job_type = String(query.job_type).trim().toLowerCase();
    }

    if (query.location && query.location !== 'all') {
        match.location = { $regex: new RegExp(String(query.location).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') };
    }

    if (query.work_mode && query.work_mode !== 'all') {
        const modeRegex = new RegExp(String(query.work_mode).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        match.$and = match.$and || [];
        match.$and.push({
            $or: [{ location: modeRegex }, { description: modeRegex }, { title: modeRegex }]
        });
    }

    const pipeline = [
        { $match: match },
        {
            $lookup: {
                from: "companies",
                localField: 'company_id',
                foreignField: '_id',
                as: "company_detail"
            }
        },
        { $unwind: "$company_detail" },
    ];

    if (query.search && String(query.search).trim()) {
        const kwRegex = new RegExp(String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        pipeline.push({
            $match: {
                $or: [
                    { title: kwRegex },
                    { description: kwRegex },
                    { requirements: kwRegex },
                    { category: kwRegex },
                    { 'company_detail.company_name': kwRegex },
                ]
            }
        });
    }

    const sortStage =
        query.sort === 'oldest'
            ? { createdAt: 1 }
            : query.sort === 'title'
            ? { title: 1 }
            : { createdAt: -1 };
    pipeline.push({ $sort: sortStage });

    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const hasPagination = query.page !== undefined || query.limit !== undefined;
    const limit = hasPagination ? Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10)) : 0;

    if (hasPagination) {
        const [result] = await Job.aggregate([
            ...pipeline,
            {
                $facet: {
                    items: [{ $skip: (page - 1) * limit }, { $limit: limit }],
                    totalCount: [{ $count: "count" }],
                },
            },
        ]);
        const total = result?.totalCount?.[0]?.count || 0;
        return {
            jobs: result?.items || [],
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        };
    }

    const items = await Job.aggregate(pipeline);
    return {
        jobs: items,
        pagination: {
            total: items.length,
            page: 1,
            limit: items.length || 10,
            totalPages: 1,
        },
    };
}

export const findJob = async (_id) => {
    if (!mongoose.Types.ObjectId.isValid(_id)) return null;
    const objectId = new mongoose.Types.ObjectId(_id);
    const [job] = await Job.aggregate([
        { $match: { _id: objectId } },
        {
            $lookup: {
                from: "companies",
                localField: "company_id",
                foreignField: "_id",
                as: "company_detail",
            },
        },
        { $unwind: { path: "$company_detail", preserveNullAndEmptyArrays: true } },
    ]);
    return job || null;
}

export const companyJobs = async (company_id) => {
    if (!company_id) {
        throw new Error("Company ID is Missing..");
    }
    return await Job.find({ company_id }).sort({ createdAt: -1 })
}

export const updateCompanyJob = async (jobId, companyId, updates) => {
    return await Job.findOneAndUpdate(
        { _id: jobId, company_id: companyId },
        updates,
        { new: true, runValidators: true }
    );
}

export const deleteCompanyJob = async (jobId, companyId) => {
    return await Job.findOneAndDelete({ _id: jobId, company_id: companyId });
}
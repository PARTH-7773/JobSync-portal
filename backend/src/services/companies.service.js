import Companies from "../models/companies.model.js";

export const createNewCompany = async (user_id, company_name, description, industry, website, location) => {

    if (!user_id || !company_name || !description || !industry || !website || !location) {
        throw new Error("All fields are required..");
    }

    const companyExist = await Companies.findOne({ user_id })
    if (companyExist) {
        companyExist.company_name = company_name;
        companyExist.description = description;
        companyExist.industry = industry;
        companyExist.website = website;
        companyExist.location = location;
        await companyExist.save()

        return companyExist;
    }
    const company = await Companies.create({
        user_id, company_name, description, industry, website, location
    })
    return company;
}

export const getCompanyProfile = async (user_id) => {
    if (!user_id) {
        throw new Error("User ID required for get company profile");
    }
    return await Companies.findOne({ user_id });
}

export const getAllPublicCompanies = async () => {
    return await Companies.aggregate([
        {
            $lookup: {
                from: "jobs",
                let: { cid: "$_id" },
                pipeline: [
                    { $match: { $expr: { $and: [{ $eq: ["$company_id", "$$cid"] }, { $eq: ["$status", "active"] }] } } },
                    { $project: { _id: 1, title: 1, job_type: 1, location: 1, salary_range: 1 } }
                ],
                as: "activeJobs"
            }
        },
        {
            $addFields: {
                activeJobCount: { $size: "$activeJobs" }
            }
        },
        { $sort: { activeJobCount: -1, createdAt: -1 } }
    ]);
}
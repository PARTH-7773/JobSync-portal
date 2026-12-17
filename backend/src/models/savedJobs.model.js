import mongoose from "mongoose";

const savedJobsSchema = new mongoose.Schema({
    seekerID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "User ID is required"],
        index: true
    },
    job_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "job",
        required: [true, 'Job ID is required']
    },
    savedAt:{
        type:Date,
        required:true,
        default: Date.now()
    }
})

const SavedJob = mongoose.model("saved_job", savedJobsSchema);

export default SavedJob;
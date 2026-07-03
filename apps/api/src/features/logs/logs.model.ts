import mongoose  from "mongoose";

const logSchema = new mongoose.Schema({
    projectId : {type : mongoose.Schema.Types.ObjectId , ref : "Project" , required : true, index: true},
    errorGroupId : {type : mongoose.Schema.Types.ObjectId , ref : "Error" , index: true},
    message : String ,
    stack : String,
    route : String,
    timestamp : {type : Date , default : Date.now, index: true}
}, { timestamps: true })

logSchema.index({ projectId: 1, timestamp: -1 });

const LogModel = mongoose.model("Log" , logSchema)

export {LogModel}

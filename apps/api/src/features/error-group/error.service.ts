import mongoose from "mongoose";
import { ProjectModel } from "../project/project.model.js";
import { ErrorModel } from "./error.model.js";
import { LogModel } from "../logs/logs.model.js";

const toObjectId = (value: string, errorMessage: string) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error(errorMessage);
    }

    return new mongoose.Types.ObjectId(value);
}

export const getErrorGroups = async (projectId: string, userId: string) => {
    const projectObjectId = toObjectId(projectId, "Invalid project id");
    const userObjectId = toObjectId(userId, "Invalid user id");

    const project = await ProjectModel.findOne({
        _id: projectObjectId,
        userId: userObjectId
    })
        .select("_id")
        .lean();

    if (!project) {
        throw new Error("Project not found or access denied");
    }

    return ErrorModel.find({ projectId: projectObjectId })
        .select("message route affectedRoutes count lastSeenAt cause fix type reasoning severity aiAnalyzed createdAt")
        .sort({ lastSeenAt: -1 })
        .limit(50)
        .lean();
}

export const getErrorGroup = async (projectId: string, errorId: string, userId: string) => {
    const projectObjectId = toObjectId(projectId, "Invalid project id");
    const errorObjectId = toObjectId(errorId, "Invalid error id");
    const userObjectId = toObjectId(userId, "Invalid user id");

    const project = await ProjectModel.findOne({
        _id: projectObjectId,
        userId: userObjectId
    })
        .select("_id")
        .lean();

    if (!project) {
        throw new Error("Project not found or access denied");
    }

    const errorGroup = await ErrorModel.findOne({
        _id: errorObjectId,
        projectId: projectObjectId
    })
        .select("message route affectedRoutes count lastSeenAt cause fix type reasoning severity aiAnalyzed createdAt")
        .lean();

    if (!errorGroup) {
        throw new Error("Error group not found");
    }

    return errorGroup;
}

export const getErrorTrend = async (projectId: string, userId: string) => {
    const projectObjectId = toObjectId(projectId, "Invalid project id");
    const userObjectId = toObjectId(userId, "Invalid user id");

    // verify ownership
    const project = await ProjectModel.findOne({
        _id: projectObjectId,
        userId: userObjectId
    })
        .select("_id")
        .lean();

    if (!project) {
        throw new Error("Project not found or access denied");
    }

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13); // last 14 days including today
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const trend = await LogModel.aggregate([
        {
            $match: {
                projectId: projectObjectId,
                timestamp: { $gte: fourteenDaysAgo }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$timestamp" }
                },
                count: { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);

    return trend.map(t => ({
        date: t._id,
        count: t.count
    }));
}

export const getTopRoutes = async (projectId: string, userId: string) => {
    const projectObjectId = toObjectId(projectId, "Invalid project id");
    const userObjectId = toObjectId(userId, "Invalid user id");

    // verify ownership
    const project = await ProjectModel.findOne({
        _id: projectObjectId,
        userId: userObjectId
    })
        .select("_id")
        .lean();

    if (!project) {
        throw new Error("Project not found or access denied");
    }

    const topRoutes = await LogModel.aggregate([
        {
            $match: {
                projectId: projectObjectId
            }
        },
        {
            $group: {
                _id: "$route",
                count: { $sum: 1 }
            }
        },
        {
            $sort: { count: -1 }
        },
        {
            $limit: 6
        }
    ]);

    return topRoutes.map(r => ({
        route: r._id || "Unknown",
        count: r.count
    }));
}

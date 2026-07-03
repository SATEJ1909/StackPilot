import { analyzeError } from "./ai.service.js";
import type { RequestHandler } from "express";
import { getErrorGroups, getErrorGroup, getErrorTrend, getTopRoutes } from "./error.service.js";
import { LogModel } from "../logs/logs.model.js";
import { ProjectModel } from "../project/project.model.js";
import { emitAnalysisUpdate } from "../../lib/socket.js";

export const getErrorGroupsHandler: RequestHandler = async (req, res) => {
    try {
        const projectId = req.query.projectId;

        if (typeof projectId !== "string") {
            res.status(400).json({ success: false, message: "projectId query param is required" });
            return;
        }

        const errors = await getErrorGroups(projectId, req.userId as string);
        res.status(200).json({ success: true, data: { errors } });
    } catch (error: any) {
        const message = error instanceof Error ? error.message : "Failed to fetch errors";
        const status = message.includes("Invalid") ? 400 : 404;

        res.status(status).json({ success: false, message });
    }
}

export const getErrorGroupHandler: RequestHandler = async (req, res) => {
    try {
        const projectId = req.query.projectId;
        const errorId = req.params.errorId;

        if (typeof projectId !== "string") {
            res.status(400).json({ success: false, message: "projectId query param is required" });
            return;
        }

        if (typeof errorId !== "string") {
            res.status(400).json({ success: false, message: "errorId param is required" });
            return;
        }

        const errorGroup = await getErrorGroup(projectId, errorId, req.userId as string);
        res.status(200).json({ success: true, data: errorGroup });
    } catch (error: any) {
        const message = error instanceof Error ? error.message : "Failed to fetch error group";
        const status = message.includes("Invalid") ? 400 : 404;

        res.status(status).json({ success: false, message });
    }
}

import { ErrorModel } from "./error.model.js";

export const analyzeErrorHandler: RequestHandler = async(req, res) =>{
    try {
        const { errorGroupId, ...data } = req.body ;
        const errorGroup = errorGroupId
            ? await ErrorModel.findById(errorGroupId)
                .select("message route projectId")
                .lean()
            : null;

        if (errorGroupId && !errorGroup) {
            res.status(404).json({ success: false, message: "Error group not found" });
            return;
        }

        if (errorGroup) {
            const project = await ProjectModel.findOne({
                _id: errorGroup.projectId,
                userId: req.userId,
            })
                .select("_id")
                .lean();

            if (!project) {
                res.status(404).json({ success: false, message: "Error group not found" });
                return;
            }
        }

        const latestLog = errorGroupId
            ? await LogModel.findOne({ errorGroupId })
                .select("message stack route")
                .sort({ timestamp: -1 })
                .lean()
            : null;
        const analysisInput = {
            message: data.message || latestLog?.message || errorGroup?.message,
            stack: data.stack || latestLog?.stack,
            route: data.route || latestLog?.route || errorGroup?.route,
        };

        if (!analysisInput.message || typeof analysisInput.message !== "string") {
            res.status(400).json({ success: false, message: "message is required for analysis" });
            return;
        }

        const result = await analyzeError(analysisInput);
        
        if (errorGroupId && errorGroup) {
            await ErrorModel.findByIdAndUpdate(errorGroupId, {
                $set: {
                    type: result.type,
                    reasoning: result.reasoning,
                    cause: result.cause,
                    fix: result.fix,
                    severity: result.severity,
                    aiAnalyzed: "done",
                },
            });

            // Notify all clients watching this project room in real-time
            const projectIdStr = errorGroup.projectId?.toString();
            if (projectIdStr) {
                emitAnalysisUpdate(projectIdStr, {
                    errorGroupId,
                    aiData: result,
                });
            }
        }

        res.status(200).json({ success: true, message: "Error analyzed successfully", data: result });
    } catch (error) {
        console.log("error" , error);
        res.status(500).json({ success : false , message: "Failed to analyze error" });
    }
}

export const getErrorTrendHandler: RequestHandler = async (req, res) => {
    try {
        const projectId = req.query.projectId;

        if (typeof projectId !== "string") {
            res.status(400).json({ success: false, message: "projectId query param is required" });
            return;
        }

        const trend = await getErrorTrend(projectId, req.userId as string);
        res.status(200).json({ success: true, data: { trend } });
    } catch (error: any) {
        const message = error instanceof Error ? error.message : "Failed to fetch error trend";
        res.status(400).json({ success: false, message });
    }
}

export const getTopRoutesHandler: RequestHandler = async (req, res) => {
    try {
        const projectId = req.query.projectId;

        if (typeof projectId !== "string") {
            res.status(400).json({ success: false, message: "projectId query param is required" });
            return;
        }

        const routes = await getTopRoutes(projectId, req.userId as string);
        res.status(200).json({ success: true, data: { routes } });
    } catch (error: any) {
        const message = error instanceof Error ? error.message : "Failed to fetch top routes";
        res.status(400).json({ success: false, message });
    }
}

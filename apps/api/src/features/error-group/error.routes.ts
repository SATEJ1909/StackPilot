import {
  analyzeErrorHandler,
  getErrorGroupsHandler,
  getErrorGroupHandler,
  getErrorTrendHandler,
  getTopRoutesHandler,
} from "./error.controller.js";
import { Router } from "express";
import { isAuthenticated } from "../../middleware/protect.js";

const ErrorRouter = Router();

ErrorRouter.get("/" , isAuthenticated , getErrorGroupsHandler);
ErrorRouter.get("/trend" , isAuthenticated , getErrorTrendHandler);
ErrorRouter.get("/top-routes" , isAuthenticated , getTopRoutesHandler);
ErrorRouter.get("/:errorId" , isAuthenticated , getErrorGroupHandler);
ErrorRouter.post("/analyze" , isAuthenticated , analyzeErrorHandler);

export default ErrorRouter ;

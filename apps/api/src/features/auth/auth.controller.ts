import type { RequestHandler } from "express";
import * as AuthService from "./auth.service.js";
import { getPrimaryFrontendOrigin, isAllowedOrigin } from "../../lib/cors.js";


export const githubAuth: RequestHandler = async (req, res) => {
    const state = AuthService.createOAuthState();
    const githubAuthUrl = AuthService.getGithubAuthUrl(state);
    const requestedRedirectOrigin = getRequestedRedirectOrigin(req.query.redirect_origin);
    const redirectOrigin = isAllowedOrigin(requestedRedirectOrigin)
        ? requestedRedirectOrigin
        : getPrimaryFrontendOrigin();

    res.cookie("github_oauth_state", state, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 10 * 60 * 1000,
    });

    if (!redirectOrigin) {
        res.status(500).json({ error: "Frontend redirect origin is not configured" });
        return;
    }

    if (redirectOrigin) {
        res.cookie("github_redirect_origin", redirectOrigin, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 10 * 60 * 1000,
        });
    }

    res.redirect(githubAuthUrl);
}

export const githubCallback: RequestHandler = async (req, res) => {
    try {
        const code = req.query.code as string;
        const state = req.query.state as string;
        const savedState = getCookie(req.headers.cookie, "github_oauth_state");
        const savedRedirectOrigin = getCookie(req.headers.cookie, "github_redirect_origin");

        res.clearCookie("github_oauth_state");
        res.clearCookie("github_redirect_origin");

        if (!state || !savedState || state !== savedState) {
            res.status(400).json({ error: "Invalid OAuth state" });
            return;
        }

        const data = await AuthService.handleGithubCallback(code);
        const frontendUrl = isAllowedOrigin(savedRedirectOrigin)
            ? savedRedirectOrigin
            : getPrimaryFrontendOrigin();

        if (!frontendUrl) {
            throw new Error("Frontend redirect origin is not configured");
        }

        const redirectUrl = new URL("/auth/callback", frontendUrl);
        redirectUrl.searchParams.set("token", data.token);
        res.redirect(redirectUrl.toString());
    } catch (error) {
        console.error("GitHub Callback Error:", error);
        const savedRedirectOrigin = getCookie(req.headers.cookie, "github_redirect_origin");
        const frontendUrl = isAllowedOrigin(savedRedirectOrigin)
            ? savedRedirectOrigin
            : getPrimaryFrontendOrigin();

        if (frontendUrl) {
            const redirectUrl = new URL("/auth/callback", frontendUrl);
            redirectUrl.searchParams.set("error", "authentication_failed");
            res.redirect(redirectUrl.toString());
            return;
        }

        res.status(500).json({ error: "Authentication failed" });
    }
}

const getRequestedRedirectOrigin = (value: unknown) => {
    if (typeof value !== "string") {
        return undefined;
    }

    try {
        return new URL(value).origin;
    } catch {
        return undefined;
    }
};

const getCookie = (cookieHeader: string | undefined, name: string) => {
    if (!cookieHeader) {
        return undefined;
    }

    const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
    const cookie = cookies.find((item) => item.startsWith(`${name}=`));

    return cookie ? decodeURIComponent(cookie.split("=")[1] || "") : undefined;
};

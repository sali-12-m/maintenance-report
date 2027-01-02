package com.campus.maintenance.controllers;

import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Base servlet adding PATCH dispatch and centralized JSON exception handling.
 */
public abstract class BaseServlet extends HttpServlet {

    private static final Logger LOGGER = Logger.getLogger(BaseServlet.class.getName());

    @Override
    protected void service(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        try {
            if ("PATCH".equalsIgnoreCase(req.getMethod())) {
                doPatch(req, resp);
            } else {
                super.service(req, resp);
            }
        } catch (ApiException e) {
            JsonUtil.writeError(resp, e.getStatusCode(), e.getMessage());
        } catch (Exception e) {
            if (e.getCause() instanceof ApiException apiEx) {
                JsonUtil.writeError(resp, apiEx.getStatusCode(), apiEx.getMessage());
                return;
            }
            if (e instanceof SQLException || e.getCause() instanceof SQLException) {
                LOGGER.log(Level.SEVERE, "Database error handling " + req.getRequestURI(), e);
                JsonUtil.writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "A database error occurred.");
                return;
            }
            LOGGER.log(Level.SEVERE, "Unhandled error handling " + req.getRequestURI(), e);
            JsonUtil.writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "An internal server error occurred.");
        }
    }

    protected void doPatch(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        JsonUtil.writeError(resp, HttpServletResponse.SC_METHOD_NOT_ALLOWED,
                "PATCH method is not supported for this endpoint.");
    }

    @FunctionalInterface
    protected interface SqlAction {
        void run() throws SQLException, IOException;
    }

    protected void execute(SqlAction action) throws ServletException, IOException {
        try {
            action.run();
        } catch (SQLException e) {
            throw new ServletException(e);
        }
    }

    protected SessionUser requireAuthenticatedUser(HttpServletRequest req) {
        SessionUser user = SessionUtil.getSessionUser(req);
        if (user == null) {
            throw new ApiException(HttpServletResponse.SC_UNAUTHORIZED, "Authentication required.");
        }
        return user;
    }

    protected String[] getPathSegments(HttpServletRequest req) {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.isBlank() || "/".equals(pathInfo)) {
            return new String[0];
        }
        String trimmed = pathInfo.startsWith("/") ? pathInfo.substring(1) : pathInfo;
        if (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed.isEmpty() ? new String[0] : trimmed.split("/");
    }
}

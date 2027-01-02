package com.campus.maintenance.filters;

import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import com.campus.maintenance.services.AuthService;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Enforces HttpSession authentication and top-level role checks for /api/* routes.
 */
public class AuthFilter implements Filter {

    private static final Logger LOGGER = Logger.getLogger(AuthFilter.class.getName());
    private final AuthService authService = new AuthService();

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse resp = (HttpServletResponse) response;

        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        String path = extractApiRelativePath(req);
        if (isPublicEndpoint(path)) {
            chain.doFilter(request, response);
            return;
        }

        SessionUser sessionUser = SessionUtil.getSessionUser(req);
        if (sessionUser == null) {
            JsonUtil.writeError(resp, HttpServletResponse.SC_UNAUTHORIZED, "Authentication required.");
            return;
        }

        try {
            User activeUser = authService.getCurrentActiveUser(sessionUser.getUserId());
            SessionUser verifiedUser = new SessionUser(
                    activeUser.getUserId(),
                    activeUser.getFullName(),
                    activeUser.getEmail(),
                    activeUser.getRole()
            );
            req.setAttribute(SessionUtil.REQ_ATTR_SESSION_USER, verifiedUser);

            if (path.startsWith("/api/admin") && verifiedUser.getRole() != Role.ADMIN) {
                JsonUtil.writeError(resp, HttpServletResponse.SC_FORBIDDEN,
                        "Administrator privileges are required.");
                return;
            }
            if (path.startsWith("/api/maintenance") && verifiedUser.getRole() != Role.MAINTENANCE) {
                JsonUtil.writeError(resp, HttpServletResponse.SC_FORBIDDEN,
                        "Maintenance staff privileges are required.");
                return;
            }

            chain.doFilter(request, response);
        } catch (ApiException e) {
            SessionUtil.invalidateSession(req, resp);
            JsonUtil.writeError(resp, e.getStatusCode(), e.getMessage());
        } catch (SQLException e) {
            LOGGER.log(Level.SEVERE, "Database error during session verification", e);
            JsonUtil.writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "A database error occurred.");
        }
    }

    private String extractApiRelativePath(HttpServletRequest req) {
        String uri = req.getRequestURI();
        String ctx = req.getContextPath();
        if (ctx != null && !ctx.isEmpty() && uri.startsWith(ctx)) {
            return uri.substring(ctx.length());
        }
        return uri;
    }

    private boolean isPublicEndpoint(String path) {
        return "/api".equals(path)
                || "/api/".equals(path)
                || "/api/auth/register".equals(path)
                || "/api/auth/login".equals(path)
                || "/api/auth/logout".equals(path)
                || "/api/auth/me".equals(path);
    }
}

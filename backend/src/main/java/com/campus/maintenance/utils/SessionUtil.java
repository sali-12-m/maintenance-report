package com.campus.maintenance.utils;

import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

/**
 * Helper for managing authenticated HttpSession attributes and session cookies.
 */
public final class SessionUtil {

    public static final String ATTR_USER_ID = "userId";
    public static final String ATTR_USER_NAME = "fullName";
    public static final String ATTR_USER_EMAIL = "email";
    public static final String ATTR_USER_ROLE = "role";
    public static final String REQ_ATTR_SESSION_USER = "cmrms.sessionUser";

    private SessionUtil() {
    }

    /**
     * Lightweight representation of the authenticated principal stored in HttpSession.
     */
    public static final class SessionUser {
        private final long userId;
        private final String fullName;
        private final String email;
        private final Role role;

        public SessionUser(long userId, String fullName, String email, Role role) {
            this.userId = userId;
            this.fullName = fullName;
            this.email = email;
            this.role = role;
        }

        public long getUserId() {
            return userId;
        }

        public String getFullName() {
            return fullName;
        }

        public String getEmail() {
            return email;
        }

        public Role getRole() {
            return role;
        }
    }

    public static HttpSession createAuthenticatedSession(HttpServletRequest request, User user) {
        HttpSession existing = request.getSession(false);
        if (existing != null) {
            existing.invalidate();
        }
        HttpSession session = request.getSession(true);
        // Rotate session ID to protect against session fixation attacks.
        request.changeSessionId();
        session.setAttribute(ATTR_USER_ID, user.getUserId());
        session.setAttribute(ATTR_USER_NAME, user.getFullName());
        session.setAttribute(ATTR_USER_EMAIL, user.getEmail());
        session.setAttribute(ATTR_USER_ROLE, user.getRole().name());
        return session;
    }

    public static SessionUser getSessionUser(HttpServletRequest request) {
        Object cached = request.getAttribute(REQ_ATTR_SESSION_USER);
        if (cached instanceof SessionUser sessionUser) {
            return sessionUser;
        }
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        Object userIdObj = session.getAttribute(ATTR_USER_ID);
        Object nameObj = session.getAttribute(ATTR_USER_NAME);
        Object emailObj = session.getAttribute(ATTR_USER_EMAIL);
        Object roleObj = session.getAttribute(ATTR_USER_ROLE);
        if (!(userIdObj instanceof Long userId) || !(nameObj instanceof String fullName)
                || !(emailObj instanceof String email) || !(roleObj instanceof String roleStr)) {
            return null;
        }
        try {
            SessionUser user = new SessionUser(userId, fullName, email, Role.valueOf(roleStr));
            request.setAttribute(REQ_ATTR_SESSION_USER, user);
            return user;
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    public static void invalidateSession(HttpServletRequest request, HttpServletResponse response) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        request.removeAttribute(REQ_ATTR_SESSION_USER);

        String contextPath = request.getContextPath();
        String cookiePath = (contextPath == null || contextPath.isEmpty()) ? "/" : contextPath;
        Cookie expiredCookie = new Cookie("JSESSIONID", "");
        expiredCookie.setPath(cookiePath);
        expiredCookie.setMaxAge(0);
        expiredCookie.setHttpOnly(true);
        expiredCookie.setSecure(Boolean.parseBoolean(System.getenv().getOrDefault("COOKIE_SECURE", "false")));
        String sameSite = System.getenv().getOrDefault("COOKIE_SAMESITE", "Lax").trim();
        if (!sameSite.isEmpty()) {
            expiredCookie.setAttribute("SameSite", sameSite);
        }
        response.addCookie(expiredCookie);
    }
}

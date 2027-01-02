package com.campus.maintenance.services;

import com.campus.maintenance.dao.UserDao;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.PasswordUtil;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.http.HttpServletResponse;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Business logic for authentication, registration, and initial admin provisioning.
 */
public class AuthService {

    private static final Logger LOGGER = Logger.getLogger(AuthService.class.getName());
    private final UserDao userDao;

    public AuthService() {
        this(new UserDao());
    }

    public AuthService(UserDao userDao) {
        this.userDao = userDao;
    }

    public User register(String fullNameRaw, String emailRaw, String passwordRaw,
                         String phoneRaw, String roleRaw) throws SQLException {
        String fullName = ValidationUtil.requireNonBlank(fullNameRaw, "Full name", 120);
        String email = ValidationUtil.validateEmail(emailRaw);
        String password = ValidationUtil.validatePassword(passwordRaw);
        String phone = ValidationUtil.validateOptionalPhone(phoneRaw);

        Role role = (roleRaw == null || roleRaw.isBlank()) ? Role.STUDENT : Role.fromString(roleRaw);
        if (role != Role.STUDENT && role != Role.STAFF) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Public registration is only permitted for STUDENT or STAFF accounts.");
        }

        if (userDao.existsByEmail(email)) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "An account with this email address already exists.");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(PasswordUtil.hash(password));
        user.setPhone(phone);
        user.setRole(role);
        user.setActive(true);
        return userDao.create(user);
    }

    public User login(String emailRaw, String passwordRaw) throws SQLException {
        String email = ValidationUtil.validateEmail(emailRaw);
        if (passwordRaw == null || passwordRaw.isBlank()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Password is required.");
        }

        User user = userDao.findByEmail(email);
        if (user == null || !PasswordUtil.verify(passwordRaw, user.getPasswordHash())) {
            throw new ApiException(HttpServletResponse.SC_UNAUTHORIZED, "Invalid email or password.");
        }
        if (!user.isActive()) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "This account has been deactivated. Contact an administrator.");
        }
        return user;
    }

    public User getCurrentActiveUser(long userId) throws SQLException {
        User user = userDao.findById(userId);
        if (user == null || !user.isActive()) {
            throw new ApiException(HttpServletResponse.SC_UNAUTHORIZED,
                    "Session is no longer valid or account is inactive.");
        }
        return user;
    }

    /**
     * Provisions an initial administrator account when INITIAL_ADMIN_EMAIL and
     * INITIAL_ADMIN_PASSWORD environment variables are configured.
     */
    public void ensureInitialAdminFromEnv() {
        String emailRaw = ValidationUtil.trimToNull(System.getenv("INITIAL_ADMIN_EMAIL"));
        String passwordRaw = System.getenv("INITIAL_ADMIN_PASSWORD");
        if (emailRaw == null || passwordRaw == null || passwordRaw.isBlank()) {
            LOGGER.info("INITIAL_ADMIN_EMAIL / INITIAL_ADMIN_PASSWORD not set; skipping automatic admin provisioning.");
            return;
        }
        try {
            String email = ValidationUtil.validateEmail(emailRaw);
            String password = ValidationUtil.validatePassword(passwordRaw);
            if (userDao.existsByEmail(email)) {
                LOGGER.info("Initial admin account already exists: " + email);
                return;
            }
            String fullName = ValidationUtil.trimToNull(System.getenv("INITIAL_ADMIN_NAME"));
            if (fullName == null) {
                fullName = "System Administrator";
            }
            String phone = ValidationUtil.validateOptionalPhone(System.getenv("INITIAL_ADMIN_PHONE"));

            User admin = new User();
            admin.setFullName(fullName);
            admin.setEmail(email);
            admin.setPasswordHash(PasswordUtil.hash(password));
            admin.setPhone(phone);
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userDao.create(admin);
            LOGGER.info("Provisioned initial ADMIN account: " + email);
        } catch (Exception e) {
            LOGGER.log(Level.WARNING, "Failed to provision initial admin account: " + e.getMessage(), e);
        }
    }
}

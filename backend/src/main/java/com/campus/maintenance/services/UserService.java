package com.campus.maintenance.services;

import com.campus.maintenance.dao.UserDao;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.PasswordUtil;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.http.HttpServletResponse;
import java.sql.SQLException;
import java.util.List;

/**
 * Business logic for user profiles and administrator user management.
 */
public class UserService {

    private final UserDao userDao;

    public UserService() {
        this(new UserDao());
    }

    public UserService(UserDao userDao) {
        this.userDao = userDao;
    }

    public User getProfile(long userId) throws SQLException {
        User user = userDao.findById(userId);
        if (user == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "User not found.");
        }
        return user;
    }

    public User updateProfile(long userId, String fullNameRaw, String phoneRaw,
                              String currentPassword, String newPassword) throws SQLException {
        User existing = getProfile(userId);
        String fullName = (fullNameRaw == null)
                ? existing.getFullName()
                : ValidationUtil.requireNonBlank(fullNameRaw, "Full name", 120);
        String phone = (phoneRaw == null)
                ? existing.getPhone()
                : ValidationUtil.validateOptionalPhone(phoneRaw);

        if (newPassword != null && !newPassword.isBlank()) {
            if (currentPassword == null || currentPassword.isBlank()) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                        "Current password is required to change your password.");
            }
            if (!PasswordUtil.verify(currentPassword, existing.getPasswordHash())) {
                throw new ApiException(HttpServletResponse.SC_UNAUTHORIZED,
                        "Current password is incorrect.");
            }
            String validatedNew = ValidationUtil.validatePassword(newPassword);
            userDao.updatePasswordHash(userId, PasswordUtil.hash(validatedNew));
        }

        return userDao.updateProfile(userId, fullName, phone);
    }

    public List<User> listUsers(String roleRaw, Boolean activeFilter, String search) throws SQLException {
        Role roleFilter = (roleRaw == null || roleRaw.isBlank()) ? null : Role.fromString(roleRaw);
        return userDao.findAll(roleFilter, activeFilter, search);
    }

    public User getUserById(long userId) throws SQLException {
        User user = userDao.findById(userId);
        if (user == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "User not found.");
        }
        return user;
    }

    public User createUserByAdmin(String fullNameRaw, String emailRaw, String passwordRaw,
                                  String phoneRaw, String roleRaw, Boolean activeOpt) throws SQLException {
        String fullName = ValidationUtil.requireNonBlank(fullNameRaw, "Full name", 120);
        String email = ValidationUtil.validateEmail(emailRaw);
        String password = ValidationUtil.validatePassword(passwordRaw);
        String phone = ValidationUtil.validateOptionalPhone(phoneRaw);
        Role role = Role.fromString(roleRaw);
        boolean active = activeOpt == null || activeOpt;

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
        user.setActive(active);
        return userDao.create(user);
    }

    public User updateUserByAdmin(long targetUserId, long actingAdminId, String fullNameRaw,
                                  String phoneRaw, String roleRaw, Boolean activeOpt) throws SQLException {
        User existing = getUserById(targetUserId);
        String fullName = (fullNameRaw == null)
                ? existing.getFullName()
                : ValidationUtil.requireNonBlank(fullNameRaw, "Full name", 120);
        String phone = (phoneRaw == null)
                ? existing.getPhone()
                : ValidationUtil.validateOptionalPhone(phoneRaw);
        Role newRole = (roleRaw == null || roleRaw.isBlank())
                ? existing.getRole()
                : Role.fromString(roleRaw);
        boolean newActive = (activeOpt == null) ? existing.isActive() : activeOpt;

        if (targetUserId == actingAdminId && (!newActive || newRole != Role.ADMIN)) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "You cannot deactivate or demote your own administrator account.");
        }

        return userDao.updateByAdmin(targetUserId, fullName, phone, newRole, newActive);
    }

    public User setUserActiveStatus(long targetUserId, long actingAdminId, boolean isActive)
            throws SQLException {
        if (targetUserId == actingAdminId && !isActive) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "You cannot deactivate your own administrator account.");
        }
        User updated = userDao.updateActiveStatus(targetUserId, isActive);
        if (updated == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "User not found.");
        }
        return updated;
    }
}

package com.campus.maintenance.config;

import com.campus.maintenance.services.AuthService;
import jakarta.servlet.ServletContext;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.SessionCookieConfig;
import jakarta.servlet.annotation.WebListener;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Configures session cookie attributes and runs initial environment-based admin setup.
 */
@WebListener
public class AppConfigListener implements ServletContextListener {

    private static final Logger LOGGER = Logger.getLogger(AppConfigListener.class.getName());

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        ServletContext context = sce.getServletContext();
        SessionCookieConfig cookieConfig = context.getSessionCookieConfig();
        cookieConfig.setHttpOnly(true);

        boolean cookieSecure = Boolean.parseBoolean(
                System.getenv().getOrDefault("COOKIE_SECURE", "false"));
        cookieConfig.setSecure(cookieSecure);

        String sameSite = System.getenv().getOrDefault("COOKIE_SAMESITE", "Lax").trim();
        if (!sameSite.isEmpty()) {
            try {
                cookieConfig.setAttribute("SameSite", sameSite);
            } catch (Exception e) {
                LOGGER.log(Level.WARNING, "Unable to set SameSite attribute on session cookie: " + e.getMessage());
            }
        }

        new AuthService().ensureInitialAdminFromEnv();
    }
}

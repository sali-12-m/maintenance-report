
package com.campus.maintenance.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DatabaseConnection {

    private static final String DB_HOST =
            System.getenv().getOrDefault("DB_HOST", "cmrms-database");

    private static final String DB_PORT =
            System.getenv().getOrDefault("DB_PORT", "5432");

    private static final String DB_NAME =
            System.getenv().getOrDefault("POSTGRES_DB", "cmrms_db");

    private static final String DB_USER =
            System.getenv().getOrDefault("POSTGRES_USER", "cmrms_user");

    private static final String DB_PASSWORD =
            System.getenv().getOrDefault("POSTGRES_PASSWORD", "");

    private static final String DB_URL =
            "jdbc:postgresql://" + DB_HOST + ":" + DB_PORT + "/" + DB_NAME;

    static {
        try {
            Class.forName("org.postgresql.Driver");
        } catch (ClassNotFoundException e) {
            throw new ExceptionInInitializerError("PostgreSQL JDBC Driver not found: " + e.getMessage());
        }
    }

    private DatabaseConnection() {
        // Prevent object creation.
    }

    public static Connection getConnection() throws SQLException {

        if (DB_PASSWORD.isBlank()) {
            throw new SQLException(
                    "Database password is not configured."
            );
        }

        return DriverManager.getConnection(
                DB_URL,
                DB_USER,
                DB_PASSWORD
        );
    }
}

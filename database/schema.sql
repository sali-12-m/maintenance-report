
-- ============================================
-- CMRMS Database Schema
-- Campus Maintenance Request Management System
-- PostgreSQL 17
-- ============================================

-- 1. USERS TABLE
CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('STUDENT', 'STAFF', 'ADMIN', 'MAINTENANCE')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. REQUEST CATEGORIES TABLE
CREATE TABLE request_categories (
    category_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. MAINTENANCE REQUESTS TABLE
CREATE TABLE maintenance_requests (
    request_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reporter_id BIGINT NOT NULL
        REFERENCES users(user_id),
    category_id BIGINT NOT NULL
        REFERENCES request_categories(category_id),
    assigned_to BIGINT
        REFERENCES users(user_id),
    title VARCHAR(200) NOT NULL,
    location VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM'
        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN (
            'PENDING',
            'ASSIGNED',
            'IN_PROGRESS',
            'RESOLVED',
            'REJECTED'
        )),
    resolution_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- 4. REQUEST STATUS HISTORY TABLE
CREATE TABLE request_status_history (
    history_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id BIGINT NOT NULL
        REFERENCES maintenance_requests(request_id) ON DELETE CASCADE,
    changed_by BIGINT
        REFERENCES users(user_id),
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    remarks TEXT,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. NOTIFICATIONS TABLE
CREATE TABLE notifications (
    notification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL
        REFERENCES users(user_id) ON DELETE CASCADE,
    request_id BIGINT
        REFERENCES maintenance_requests(request_id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_users_role
    ON users(role);

CREATE INDEX idx_requests_reporter
    ON maintenance_requests(reporter_id);

CREATE INDEX idx_requests_assigned_to
    ON maintenance_requests(assigned_to);

CREATE INDEX idx_requests_status
    ON maintenance_requests(status);

CREATE INDEX idx_requests_category
    ON maintenance_requests(category_id);

CREATE INDEX idx_requests_created_at
    ON maintenance_requests(created_at);

CREATE INDEX idx_status_history_request
    ON request_status_history(request_id);

CREATE INDEX idx_notifications_user
    ON notifications(user_id);

-- ============================================
-- INITIAL REQUEST CATEGORIES
-- ============================================

INSERT INTO request_categories (category_name, description)
VALUES
    ('Electrical', 'Electrical faults and power-related problems'),
    ('Plumbing', 'Water supply, pipes, and drainage problems'),
    ('Furniture', 'Broken desks, chairs, and other furniture'),
    ('Classroom Equipment', 'Projectors, boards, and classroom equipment'),
    ('Building Maintenance', 'Doors, windows, walls, and structural problems'),
    ('Cleaning and Sanitation', 'Cleaning and sanitation-related problems');

-- Active: 1750242371651@@127.0.0.1@5432@pulsa_online
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id uuid DEFAULT gen_random_uuid (),
    name varchar(255) NOT NULL,
    email varchar(255) NOT NULL,
    password varchar(255) NOT NULL,
    role varchar(255) NOT NULL DEFAULT 'user',
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT users_role_check CHECK (
        (
            (role)::text = ANY (
                ARRAY['admin'::text, 'user'::text]
            )
        )
    )
);

CREATE TABLE refresh_token (
    refresh_token TEXT NOT NULL,
    expired_at timestamp with time zone,
    PRIMARY KEY (refresh_token)
);

CREATE TABLE categories (
    id uuid DEFAULT gen_random_uuid (),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description text,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (id)
);

CREATE TABLE orders (
    id uuid DEFAULT gen_random_uuid (),
    product VARCHAR(255) NOT NULL,
    product_code VARCHAR(255) NOT NULL,
    amount INTEGER NOT NULL,
    phone_number VARCHAR(255) NOT NULL,
    total_payment INTEGER,
    payment_number TEXT,
    expired_at timestamptz,
    payment_status VARCHAR(255),
    delivered_status VARCHAR(255),
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    supplier_trx_id VARCHAR(255),
    delivered_attempts integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
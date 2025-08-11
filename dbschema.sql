-- PostgreSQL schema for the FinanceFlow application

-- Drop tables in reverse order of creation to avoid foreign key constraints issues
DROP TABLE IF EXISTS transaction_splits;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS recurring_bills;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS stocks;
DROP TABLE IF EXISTS cards;
DROP TABLE IF EXISTS friends;
DROP TABLE IF EXISTS users;

-- Drop custom types if they exist
DROP TYPE IF EXISTS card_provider;
DROP TYPE IF EXISTS transaction_type;
DROP TYPE IF EXISTS bill_frequency;

-- Enum type for card providers
CREATE TYPE card_provider AS ENUM ('visa', 'mastercard', 'amex');

-- Enum type for transaction types
CREATE TYPE transaction_type AS ENUM ('income', 'expense');

-- Enum type for recurring bill frequency
CREATE TYPE bill_frequency AS ENUM ('monthly', 'yearly');

-- Table for users
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    avatar_url VARCHAR(255)
);

-- Table for friends
CREATE TABLE friends (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);

-- Table for payment cards
CREATE TABLE cards (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    last4 CHAR(4) NOT NULL,
    provider card_provider NOT NULL
);

-- Table for categories
CREATE TABLE categories (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type transaction_type NOT NULL
);

-- Table for stocks
CREATE TABLE stocks (
    id VARCHAR(255) PRIMARY KEY,
    ticker VARCHAR(10) NOT NULL,
    name VARCHAR(255) NOT NULL,
    shares NUMERIC(15, 5) NOT NULL,
    purchase_price NUMERIC(15, 2) NOT NULL,
    current_price NUMERIC(15, 2) NOT NULL,
    dividends NUMERIC(15, 2) DEFAULT 0
);

-- Table for transactions
CREATE TABLE transactions (
    id VARCHAR(255) PRIMARY KEY,
    type transaction_type NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    description VARCHAR(255) NOT NULL,
    category_id VARCHAR(255) REFERENCES categories(id),
    date DATE NOT NULL,
    card_id VARCHAR(255) REFERENCES cards(id),
    place VARCHAR(255)
);

-- Table for recurring bills
CREATE TABLE recurring_bills (
    id VARCHAR(255) PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    category_id VARCHAR(255) REFERENCES categories(id),
    frequency bill_frequency NOT NULL,
    next_due_date DATE NOT NULL
);

-- Join table for expense splitting (many-to-many relationship)
CREATE TABLE transaction_splits (
    transaction_id VARCHAR(255) REFERENCES transactions(id) ON DELETE CASCADE,
    friend_id VARCHAR(255) REFERENCES friends(id) ON DELETE CASCADE,
    PRIMARY KEY (transaction_id, friend_id)
);

-- You can add sample data using INSERT statements below if needed.
-- Example:
-- INSERT INTO users (id, name, email, avatar_url) VALUES ('user-1', 'Alex Doe', 'alex.doe@example.com', 'https://placehold.co/100x100.png');

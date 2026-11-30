# Discussion Forum Application

**Version:** 0.0.1

<p align="left">
  <img src="https://img.shields.io/badge/Domain-Backend%20Development-blue">
  <img src="https://img.shields.io/badge/Runtime-Node.js-green?logo=node.js">
  <img src="https://img.shields.io/badge/Framework-Express.js-black?logo=express">
  <img src="https://img.shields.io/badge/Database-SQLite-blue?logo=sqlite">
  <img src="https://img.shields.io/badge/Package%20Manager-pnpm-orange?logo=pnpm">
  <img src="https://img.shields.io/badge/Authentication-JWT-purple">
  <img src="https://img.shields.io/badge/Status-In%20Development-yellow">
  <img src="https://img.shields.io/badge/License-MIT-yellow">
  <img src="https://img.shields.io/github/last-commit/yashwanth-bu/discussion_forum_application">
</p>

## Project Overview

A REST API-based Discussion Forum Application where users can create discussions, share ideas, comment on posts, reply to other users, and interact through voting.

The application provides user authentication, discussion management, category organization, and content moderation.

## Technologies Used

| Technology        | Purpose    |
| ----------------- | ---------- |
| Runtime           | Node.js    |
| Language          | JavaScript |
| Package Manager   | pnpm       |
| Backend Framework | Express.js |
| Database          | PostgreSQL |
| Authentication    | JWT        |
| Password Hashing  | Argon2     |

## Core Features

- User registration and authentication.
- User profile management.
- Create, update, delete, and view discussions.
- Comment and reply to discussions.
- Upvote and remove votes.
- Browse discussions by category.
- Search discussions.
- Latest and popular discussion feeds.
- Report inappropriate content.
- Role-based access control (User, Moderator, Admin).

## API Endpoints

**Base URL:** `/api/v1`

### 1. Authentication

| Method | Endpoint           | Description            |
| ------ | ------------------ | ---------------------- |
| POST   | `/auth/register` | Register user          |
| POST   | `/auth/login`    | Login user             |
| POST   | `/auth/logout`   | Logout user            |
| GET    | `/auth/me`       | Get authenticated user |

### 2. Users

| Method | Endpoint           | Description      |
| ------ | ------------------ | ---------------- |
| GET    | `/users/:userId` | Get user profile |
| PATCH  | `/users/me`      | Update profile   |
| DELETE | `/users/me`      | Delete account   |

### 3. Discussions

| Method | Endpoint             | Description            |
| ------ | -------------------- | ---------------------- |
| POST   | `/discussions`     | Create discussion      |
| GET    | `/discussions`     | Get all discussions    |
| GET    | `/discussions/:id` | Get discussion details |
| PATCH  | `/discussions/:id` | Update discussion      |
| DELETE | `/discussions/:id` | Delete discussion      |

### 4. Comments

| Method | Endpoint                      | Description          |
| ------ | ----------------------------- | -------------------- |
| POST   | `/discussions/:id/comments` | Add comment or reply |
| GET    | `/discussions/:id/comments` | Get comments         |
| PATCH  | `/comments/:id`             | Update comment       |
| DELETE | `/comments/:id`             | Delete comment       |

### 5. Voting

| Method | Endpoint                  | Description       |
| ------ | ------------------------- | ----------------- |
| PUT    | `/discussions/:id/vote` | Upvote discussion |
| DELETE | `/discussions/:id/vote` | Remove vote       |
| PUT    | `/comments/:id/vote`    | Upvote comment    |
| DELETE | `/comments/:id/vote`    | Remove vote       |

### 6. Categories

| Method | Endpoint            | Description        |
| ------ | ------------------- | ------------------ |
| GET    | `/categories`     | Get all categories |
| POST   | `/categories`     | Create category    |
| PATCH  | `/categories/:id` | Update category    |
| DELETE | `/categories/:id` | Delete category    |

### 7. Feed and Search

| Method | Endpoint          | Description         |
| ------ | ----------------- | ------------------- |
| GET    | `/feed/latest`  | Latest discussions  |
| GET    | `/feed/popular` | Popular discussions |
| GET    | `/search`       | Search discussions  |

### 8. Moderation

| Method | Endpoint                        | Description          |
| ------ | ------------------------------- | -------------------- |
| POST   | `/reports`                    | Report content       |
| GET    | `/moderation/reports`         | Get reported content |
| PATCH  | `/moderation/reports/:id`     | Update report status |
| DELETE | `/moderation/discussions/:id` | Remove discussion    |
| DELETE | `/moderation/comments/:id`    | Remove comment       |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/yashwanth-bu/discussion_forum_application.git
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_secret_key
```

### 4. Start the development server

```bash
pnpm dev
```

## Future Enhancements

- WebSocket-based real-time notifications.
- User following system.
- Bookmarks and saved discussions.
- Real-time discussion updates.
- User reputation system.

## Version

**0.0.1** – Initial project setup and API development.

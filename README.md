# Library Management System

A web app to manage books, categories, members and book borrowing.

**Live site:** https://library-management-phi-six.vercel.app

## Technologies
Node.js, Express.js, PostgreSQL, HTML, CSS, JavaScript, Bootstrap, Vercel

## Features
- Add, view, edit and delete books, categories and members
- Search books by title
- Issue and return books
- Dashboard with totals
- Input validation and error messages

## Setup
1. Clone the repository: `git clone https://github.com/jawadmrwt01/library_management.git`
2. Install packages: `npm install`
3. Create a PostgreSQL database with the tables `categories`, `books`, `members` and `borrowings`
4. Create a `.env` file:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=your_database
```

5. Start the server: `node server.js`
6. Open http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/categories | List categories |
| GET | /api/categories/:id | View one category |
| POST | /api/categories | Add a category |
| PUT | /api/categories/:id | Rename a category |
| DELETE | /api/categories/:id | Delete a category |
| GET | /api/books?search= | List or search books |
| GET | /api/books/:id | View one book |
| POST | /api/books | Add a book |
| PUT | /api/books/:id | Update a book |
| DELETE | /api/books/:id | Delete a book |
| GET | /api/members | List members |
| GET | /api/members/:id | View one member |
| POST | /api/members | Add a member |
| PUT | /api/members/:id | Update a member |
| DELETE | /api/members/:id | Delete a member |
| GET | /api/borrowings | List borrowing records |
| GET | /api/borrowings/:id | View one record |
| POST | /api/borrowings | Issue a book |
| PUT | /api/borrowings/:id/return | Return a book |
| DELETE | /api/borrowings/:id | Delete a record |
Book Service UI (Block 3)

Frontend part of Book Service project.

Tech stack:
React
React Router
Axios

Requirements:
Node.js 18+
Running backend on http://localhost:8080

How to run:
npm install
npm start

Frontend runs on:
http://localhost:3051

Main pages:
Books list:
http://localhost:3051/books?lang=ua

Create new book:
http://localhost:3051/books/new?lang=ua

Book details:
http://localhost:3051/books/{id}?lang=ua

Implemented functionality:
Books list with server-side filtering (genre, year from, year to)
Pagination with page and size stored in URL parameters
Delete book with confirmation dialog and success notification
Book details page with view and edit modes
Form validation on create and update
Cancel actions return user back to books list preserving filters and pagination

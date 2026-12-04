# BookNook

**Live site:** [https://book-nook-hazel.vercel.app](https://book-nook-hazel.vercel.app)

BookNook is a small online library for discovering books, sharing your own, and borrowing a community read for a while. This repository contains the Next.js frontend; the Express and MongoDB library API is developed separately.

## What you can do

- Browse the newest community additions and explore the full book collection.
- Search and filter books by title, author, and category.
- Create an account with email and password or continue with Google.
- Add a book with a cover image, category, description, and copy count.
- Edit or remove books you contributed to the shared shelves.
- Borrow available titles, track return dates, and return a book when you finish.
- Use the responsive interface on mobile, tablet, and desktop.
- Get clear loading, empty, success, and error states throughout the library.

## Run locally

1. Install dependencies with `npm install`.
2. Set up the existing Better Auth configuration in `.env.local` for your Next.js authentication service.
3. Set `NEXT_PUBLIC_API_URL` to the base URL of your Express API (for example, `http://localhost:5000`).
4. Optionally set `NEXT_PUBLIC_IMGBB_API_KEY` to enable cover uploads. Without it, paste a public image URL into the book form.
5. Start the frontend with `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

The frontend calls these API routes: `GET /books`, `GET /books/:id`, `POST /books`, `PATCH /books/:id`, `DELETE /books/:id`, `POST /borrows`, `GET /borrows`, and `DELETE /borrows/:id`. It sends requests with credentials included and expects JSON responses (book lists may be a direct array or wrapped as `{ "books": [] }`; borrow lists may be `{ "borrows": [] }`). Configure the API's CORS and authentication to accept the deployed frontend origin.

## Stack

- Next.js App Router and React
- Better Auth for frontend sign-in and registration
- Swiper for the homepage featured-book carousel
- Express and MongoDB API (maintained separately)

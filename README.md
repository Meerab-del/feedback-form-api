<img width="769" height="77" alt="image" src="https://github.com/user-attachments/assets/1e1cf9e4-8510-4014-88e9-5c23d1824f8b" />

# Intern Feedback Form

This is a simple beginner-friendly feedback form. It lets a user enter their name, email, category, rating, and message. The form checks the input, sends it to a mock API, and shows clear messages for loading, success, and errors.

## What the project includes

- A clear form with labels and simple instructions
- Helpful error messages under each field
- A submit button that shows a loading state while sending
- A success message with the saved ID after the request finishes
- A simple "Recent feedback" section in English

## How to run it

1. Open the project folder.
2. Open a terminal in that folder.
3. Run this command:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and go to:
   ```text
   http://127.0.0.1:8000/
   ```

## What the form does

- Validates the input before sending
- Sends the data with a POST request to JSONPlaceholder
- Keeps the form data if there is an error so the user can try again

## API choice

This project uses JSONPlaceholder at `https://jsonplaceholder.typicode.com/posts` because it is easy to use and returns a fake success response with an ID.

## Screenshots

- Validation errors:<img width="782" height="672" alt="failure" src="https://github.com/user-attachments/assets/c34ba362-1a5c-4be5-981c-9f11a4184eff" />
- Success state: <img width="768" height="82" alt="success" src="https://github.com/user-attachments/assets/33865046-2d32-4046-881d-f94394593515" />

## Live demo

Live link: https://feedback-form-api-lovat.vercel.app/

## What I learned

This project helped me understand how a form can check user input before sending it. It also showed me how to use the fetch API and how to give users clear feedback while the request is running.

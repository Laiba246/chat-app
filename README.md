
# Beyond Questions AI

## Introduction

Beyond Questions AI is a web-based chatbot that allows users to ask questions and get answers on different topics. The purpose of this project is to provide a simple platform where users can learn new things, explore ideas, and get help with their everyday questions.

The chatbot can help with programming, science, education, language learning, general knowledge, writing, and other topics.

## Features

The main features of this project are:

1. **System Prompt:** The chatbot has a defined role and instructions that guide how it responds to users.

2. **Conversation Memory:** The application saves previous conversations in MongoDB and uses them as context when answering new questions.

3. **Model Selector:** Users can select between the available Gemini AI models from the dropdown menu.

4. **Chat History:** Previous questions and AI responses are saved so they remain available when the user opens the application again.

5. **Delete Conversation:** Users can delete individual conversations from their chat history.

6. **Markdown Support:** AI responses are displayed with proper formatting to make them easier to read.

## Technologies Used

The following technologies were used to develop this project:

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- EJS
- MongoDB
- Mongoose
- Google Gemini API
- Vercel AI SDK
- Vercel (Deployment)

## Environment Variables

The application requires the following environment variables to connect with the AI model and database:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `MONGO_URI`

These variables should be added to a `.env` file in the project folder. Actual API keys and database credentials should not be shared publicly.

## How to Run the Project Locally

First, clone the repository from GitHub:

```bash
git clone https://github.com/Laiba246/chat-app.git
```

Open the project folder:

```bash
cd chat-app
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file in the main project folder and add the required environment variables.

After setting up the environment variables, start the application using:

```bash
node index.js
```

Open the following address in your browser:

`http://localhost:3000`

## Live Application

Live URL:https://beyond-questions-ai.vercel.app/ 
## Conclusion

This project helped me understand how to develop a web-based AI chatbot and connect it with a database. It also gave me practical experience with Node.js, Express, MongoDB, API integration, conversation memory, and deploying an application online.

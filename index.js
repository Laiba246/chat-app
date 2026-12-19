
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";

const app = express();

// Express configuration
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// Available AI models
const availableModels = [
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite"
];

// Default model
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// System prompt
const SYSTEM_PROMPT = `
You are Beyond Questions AI, a friendly, intelligent and helpful AI companion.

Your purpose is to help people learn, explore, understand and create.

You can assist with:
- Programming and technology
- Science and general knowledge
- Language learning
- Writing and creativity
- Education and problem solving
- Everyday questions and ideas

Give accurate, clear and useful answers.
Explain difficult concepts in simple language.
Use examples when helpful.
Be friendly, patient and respectful.
Organize longer answers using headings and bullet points when appropriate.
Answer simple questions directly without unnecessary explanations.
`;

// MongoDB chat schema
const chatSchema = new mongoose.Schema({
    user_prompt: {
        type: String,
        required: true,
        trim: true
    },

    ai_response: {
        type: String,
        required: true,
        trim: true
    }
}, { timestamps: true });

// Index for retrieving recent conversations
chatSchema.index({ createdAt: -1 });

const Chat = mongoose.model("chat", chatSchema);


// HOME ROUTE
app.get("/", async (req, res) => {
    try {
        const chats = await Chat.find()
            .sort({ createdAt: 1 })
            .lean();

        res.render("home", { chats });

    } catch (error) {
        console.error("Error retrieving chats:", error);
        res.status(500).send("Unable to load conversations.");
    }
});


// DELETE INDIVIDUAL CHAT ROUTE
app.post("/delete/:id", async (req, res) => {
    try {

        const chatId = req.params.id;

        // Validate the chat ID
        if (!mongoose.isValidObjectId(chatId)) {
            return res.status(400).send("Invalid chat ID.");
        }

        // Delete only the selected conversation
        const deletedChat = await Chat.findByIdAndDelete(chatId);

        if (!deletedChat) {
            return res.status(404).send("Conversation not found.");
        }

        console.log("Individual conversation deleted:", chatId);

        res.redirect("/");

    } catch (error) {
        console.error("Error deleting conversation:", error);
        res.status(500).send("Unable to delete this conversation.");
    }
});


// NEW CHAT ROUTE
app.post("/new", async (req, res) => {

    const requestId = randomUUID().slice(0, 8);
    const requestStart = performance.now();

    const logTime = (label, startTime) => {
        const duration = (performance.now() - startTime).toFixed(2);
        console.log(`[${requestId}] ${label}: ${duration} ms`);
    };

    let aiStart;

    console.log(`[${requestId}] New request received`);

    try {
        // Get prompt and selected model
        const prompt = req.body.prompt?.trim();

        let selectedModel = req.body.model;

        if (!prompt) {
            return res.redirect("/");
        }

        // Validate selected model
        if (!availableModels.includes(selectedModel)) {
            selectedModel = DEFAULT_MODEL;
        }

        console.log(`[${requestId}] Selected model: ${selectedModel}`);

        // Retrieve the 8 most recent conversations
        const databaseStart = performance.now();

        const previousChats = await Chat.find()
            .sort({ createdAt: -1 })
            .limit(8)
            .select("user_prompt ai_response")
            .lean();

        logTime("Database retrieval", databaseStart);

        // Maintain chronological order
        previousChats.reverse();

        // Prepare conversation history
        const messages = [];

        previousChats.forEach(chat => {
            messages.push({
                role: "user",
                content: chat.user_prompt.slice(0, 1500)
            });

            messages.push({
                role: "assistant",
                content: chat.ai_response.slice(0, 2500)
            });
        });

        // Add current user question
        messages.push({
            role: "user",
            content: prompt
        });

        // Generate AI response
        aiStart = performance.now();

        const { text } = await generateText({
            model: google(selectedModel),

            system: SYSTEM_PROMPT,

            messages: messages,

            // Retry temporary API failures
            maxRetries: 2,

            abortSignal: AbortSignal.timeout(60000)
        });

        logTime("AI generation", aiStart);

        // Save conversation in MongoDB
        const savingStart = performance.now();

        await Chat.create({
            user_prompt: prompt,
            ai_response: text
        });

        logTime("Database saving", savingStart);

        // Return to homepage
        res.redirect("/");

    } catch (error) {

        console.error(`[${requestId}] Error:`, error);

        if (aiStart !== undefined) {
            logTime("AI generation until error", aiStart);
        }

        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            return res.status(504).send(
                "The AI took too long to respond. Please try again."
            );
        }

        res.status(500).send(
            "Something went wrong while generating your response. Please try again."
        );

    } finally {
        logTime("Total request time", requestStart);
    }
});


// START SERVER
function runApp() {
    app.listen(3000, () => {
        console.log("Server is running at: http://localhost:3000");
    });
}


// CONNECT TO MONGODB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to the database.");
        runApp();
    })
    .catch(error => {
        console.error("Error connecting to the database:", error);
    });

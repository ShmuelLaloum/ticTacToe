import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => {
  res.send("Tic Tac Toe Server is running 🎮");
});

export default app;

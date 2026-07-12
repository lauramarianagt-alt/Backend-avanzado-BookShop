import express from "express";
import cors from "cors";

import "./infraestructure/shared/Container";
import { bookRoutes } from "./ui/book/routes/bookRoutes";
import { userRoutes } from "./ui/user/routes/userRoutes";
import { meRoutes } from "./ui/book/routes/meRoutes";

const app = express();

app.use(cors());
app.use(express.json());

app.use(userRoutes);
app.use("/books", bookRoutes);
app.use("/me", meRoutes);

export { app };
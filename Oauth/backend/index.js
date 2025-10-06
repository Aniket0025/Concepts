import dotenv from "dotenv";
import express from "express";
import session from "express-session";
import passport from "passport";
import "./config/passport.js";
import googleRoutes from "./routes/google-routes.js";
import { connectDB } from "./config/db.js";
dotenv.config();


const app = express();
const PORT = process.env.PORT;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hello ANiket")
})

app.use(session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: false
}))

app.use(passport.initialize());
app.use(passport.session());

app.use("/api", googleRoutes);

app.listen(PORT, () => {
    connectDB();
    console.log(`Server Start ${PORT}`);
})

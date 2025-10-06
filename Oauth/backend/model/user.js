import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    googleId: String,
    username: String,
    name: String,
    image: String,
});

const User = mongoose.model("User", userSchema);
export default User;

import dotenv from "dotenv";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../model/user.js";
dotenv.config();

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "http://localhost:4000/api/auth/google/callback",
        },
        async function (accessToken, refreshToken, profile, done) {
            try {
                // Check if user already exists
                let existingUser = await User.findOne({ googleId: profile.id });

                if (existingUser) {
                    // User exists
                    return done(null, existingUser);
                }

                // If user doesn't exist, create new user
                const newUser = new User({
                    googleId: profile.id,
                    name: profile.displayName,
                    username: profile.emails[0].value.split("@")[0], // Example: generate username from email
                    image: profile.photos[0].value,
                });

                await newUser.save();
                return done(null, newUser);
            } catch (err) {
                return done(err, null);
            }
        }
    )
);

// For session support
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

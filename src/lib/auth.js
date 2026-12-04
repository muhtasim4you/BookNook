import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.DATABASE_URI);
const db = client.db("book-nook");

export const auth = betterAuth({
    plugins: [
        jwt({
            sessionCookieCache: true,
            jwt: {
                issuer: process.env.AUTH_JWT_ISSUER || "BookNook",
                audience: process.env.AUTH_JWT_AUDIENCE || "BookNook API",
            },
        }),
    ],
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
    },
    session: {
        cookieCache: {
            enabled: true,
            strategy: "jwt",
            maxAge: 7 * 24 * 60 * 60,
        },
    },
    trustedOrigins: [
        "http://localhost:3000",
        "https://book-nook-hazel.vercel.app",
    ],
    socialProviders: {
        ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
            ? {
                google: {
                    clientId: process.env.GOOGLE_CLIENT_ID,
                    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                },
            }
            : {}),
    },
    database: mongodbAdapter(db, {
        client,
    }),
});
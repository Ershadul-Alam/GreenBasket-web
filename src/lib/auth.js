import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const globalForMongo = globalThis;
const client =
  globalForMongo.__greenBasketMongoClient ||
  new MongoClient(process.env.DB_URI);
if (!globalForMongo.__greenBasketMongoClient) {
  globalForMongo.__greenBasketMongoClient = client;
}

const db = client.db();

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  trustedOrigins: [
    process.env.BETTER_AUTH_URL || "http://localhost:3000",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    async sendResetPassword({ user, url }) {
      // Development-safe logging; plug in SMTP/Resend in production
      console.log(`[GreenBasket Auth] Password reset requested for ${user.email}: ${url}`);
    },
  },
  socialProviders,
  user: {
    additionalFields: {
      role: {
        type: ["admin", "storeManager", "customer", "user"],
        input: false,
        defaultValue: "customer",
      },
      storeId: {
        type: "string",
        input: false,
        required: false,
      },
      isActive: {
        type: "boolean",
        input: false,
        defaultValue: true,
      },
      phone: {
        type: "string",
        input: true,
        required: false,
      },
      address: {
        type: "string",
        input: true,
        required: false,
      },
    },
  },
});

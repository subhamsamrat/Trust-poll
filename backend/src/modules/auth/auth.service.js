import crypto from "crypto";
import Api_error from "../../common/utils/Api_error.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../common/utils/jwt.js";
import { db } from "../../common/config/db.js";
import { eq } from "drizzle-orm";
import { usersTable } from "../../common/config/models/auth.schema.js";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library"; // Google's official library to exchange auth codes & verify ID tokens

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// REGISTER
export const register = async ({ name, email, password }) => {
  const isExist = await db.select().from(usersTable).where(eq(usersTable.email, email));

  if (isExist.length > 0) {
    throw Api_error.conflict(`User with email ${email} already exists`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await db.insert(usersTable).values({
    name,
    email,
    password: hashedPassword,
  }).returning({ id: usersTable.id });

  return result;
};

// GOOGLE LOGIN
export const googleLogin = async (code) => {
  try {
    // Reject immediately if no authorization code was sent from the frontend
    if (!code) {
      throw Api_error.badrequest("Google authorization code is required");
    }

    // Create Google OAuth client using backend credentials
    // "postmessage" is required as the redirect URI when using @react-oauth/google popup auth-code flow
    const googleClient = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      "postmessage"
    );

    // Exchange the one-time authorization code from React for Google tokens (including id_token)
    const { tokens } = await googleClient.getToken(code);

    // Make sure Google actually returned an id_token
    if (!tokens.id_token) {
      throw Api_error.unauthorized("Google authentication failed");
    }

    // Verify the id_token's signature, expiry, and audience (must match our GOOGLE_CLIENT_ID)
    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    // Extract the verified user profile data from the decoded Google token
    const payload = ticket.getPayload();

    // Never allow login if Google didn't return an email or the email is not verified
    if (!payload?.email || !payload?.email_verified) {
      throw Api_error.unauthorized("Google email is not verified");
    }

    // Normalize email to lowercase to match local register/login DTO behavior
    const email = payload.email.toLowerCase();
    // Use Google's unique user ID (sub = subject)
    const googleId = payload.sub;
    // Use Google's display name (fallback to email prefix) and trim to DB varchar(45) limit
    const name = (payload.name || email.split("@")[0]).slice(0, 45);
    // Grab the Google profile picture URL if available
    const profilePicture = payload.picture || null;

    // Look up whether a user with this email already exists in PostgreSQL
    let [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    if (!user) {
      // Case 1: New user -> create an account with provider = "google" and password = null
      [user] = await db
        .insert(usersTable)
        .values({
          name,
          email,
          password: null,
          provider: "google",
          googleId,
          profile_picture: profilePicture,
        })
        .returning();
    } else if (!user.googleId || !user.profile_picture) {
      // Case 2: Existing local user with same email -> link Google ID & profile picture
      [user] = await db
        .update(usersTable)
        .set({
          googleId: user.googleId || googleId,
          profile_picture: user.profile_picture || profilePicture,
        })
        .where(eq(usersTable.id, user.id))
        .returning();
    }

    // From here on, it is identical to normal email/password login:
    // Generate your own short-lived JWT access token
    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    // Generate your own long-lived JWT refresh token
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email });

    // Store only the SHA-256 hash of the refresh token in the database
    await db
      .update(usersTable)
      .set({ refreshToken: hashToken(refreshToken) })
      .where(eq(usersTable.id, user.id));

    // Return only safe public user fields (never return password or refreshToken)
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      provider: user.provider,
      profile_picture: user.profile_picture,
    };

    return { user: safeUser, accessToken, refreshToken };
  } catch (error) {
    // Log the error on the server for debugging
    console.log("Error in Google login:", error);
    // Re-throw known Api_error responses as-is (400/401/etc.)
    if (error instanceof Api_error) {
      throw error;
    }
    // Wrap unexpected errors into a generic 500 error
    throw Api_error.internal("Internal server error");
  }
};

// LOGIN
export const login = async ({ email, password }) => { 
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

    if (!user) {
      throw Api_error.unauthorized("Invalid email or password");
    }
    // Prevent bcrypt.compare crash if this account was created via Google (password is null)
    if (!user.password) {
      throw Api_error.unauthorized("This account uses Google Sign-In. Please continue with Google.");
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw Api_error.unauthorized("Invalid email or password");
    }

    const accessToken = await generateAccessToken({ id: user.id, email: user.email });
    const refreshToken = await generateRefreshToken({ id: user.id, email: user.email });
   console.log("user verified token generated");
   
    await db.update(usersTable).set({ refreshToken: hashToken(refreshToken) }).where(eq(usersTable.id, user.id));

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      provider: user.provider,
      profile_picture: user.profile_picture,
    };
    return { user: safeUser, accessToken, refreshToken };
  } catch (error) {
    console.log("Error in user login:", error);
    if (error instanceof Api_error) {
      throw error;
    }

    throw Api_error.internal("Internal server error");
  }
};

// REFRESH TOKEN
export const refresh = async (token) => {
  try {
    if (!token) {
      throw Api_error.unauthorized("Refresh token missing");
    }
    const decoded = verifyRefreshToken(token);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.id));

    if (!user) {
      throw Api_error.unauthorized("User no longer exists");
    }

    if (user.refreshToken !== hashToken(token)) {
      throw Api_error.unauthorized("Invalid refresh token");
    }
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
    });

    return { accessToken };
  } catch (error) {
    console.log("Error in token refresh:", error);

    if (error instanceof Api_error) {
      throw error;
    }

    if (error.name === "TokenExpiredError") {
      throw Api_error.unauthorized("Refresh token expired");
    }
    if (error.name === "JsonWebTokenError") {
      throw Api_error.unauthorized("Invalid refresh token");
    }

    throw Api_error.internal("Internal server error");
  }
};

// LOGOUT
export const logout = async (userId) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

    if (!user) throw Api_error.notFound("user not found");

    await db.update(usersTable).set({
      refreshToken: null,
    }).where(eq(usersTable.id, userId));

    return;
  } catch (error) {
    console.log("Error in user logout:", error);
    if (error instanceof Api_error) {
      throw error;
    }
    throw Api_error.internal("Internal server error");
  }
};

// GET CURRENT USER
export const getMe = async (userId) => {
  try {
    const [user] = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        provider: usersTable.provider,
        profile_picture: usersTable.profile_picture,
      })
      .from(usersTable)
      .where(eq(usersTable.id, userId));

    if (!user) {
      throw Api_error.notFound("User not found");
    }

    return user;
  } catch (error) {
    console.log("Error in getMe:", error);
    if (error instanceof Api_error) {
      throw error;
    }
    throw Api_error.internal("Internal server error");
  }
};

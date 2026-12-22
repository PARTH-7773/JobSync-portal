import { validationResult } from "express-validator";
import Redis from "ioredis";
import https from "https";
import jwt from "jsonwebtoken";
import {getAuth} from 'firebase-admin/auth'
import {
  createUser,
  createSeekerProfile,
  seekerProfile,
  seekerProfileUpdate,
} from "../services/user.service.js";
import BlackListToken from "../models/blackList.model.js";
import User from "../models/user.model.js";
import app from "../config/firebase.js";

// Redis Client
const redis = new Redis(process.env.REDIS_URI, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});
redis.on("error", () => {});

let cachedGoogleCerts = { keys: null, expiresAt: 0 };

const fetchGooglePublicCerts = () => {
  if (cachedGoogleCerts.keys && Date.now() < cachedGoogleCerts.expiresAt) {
    return Promise.resolve(cachedGoogleCerts.keys);
  }
  return new Promise((resolve, reject) => {
    https
      .get(
        "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com",
        (resp) => {
          let raw = "";
          resp.on("data", (chunk) => (raw += chunk));
          resp.on("end", () => {
            try {
              const keys = JSON.parse(raw);
              const cacheControl = resp.headers["cache-control"] || "";
              const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
              const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
              cachedGoogleCerts = {
                keys,
                expiresAt: Date.now() + maxAgeSec * 1000,
              };
              resolve(keys);
            } catch (err) {
              reject(err);
            }
          });
        }
      )
      .on("error", reject);
  });
};

const verifyFirebaseIdToken = async (idToken) => {
  const decoded = await getAuth(app).verifyIdToken(idToken)
  console.log(decoded)
  return decoded;


  // const unverified = jwt.decode(idToken, { complete: true });
  // if (!unverified || !unverified.header?.kid) {
  //   throw new Error("Invalid Firebase token header");
  // }
  // const certs = await fetchGooglePublicCerts();
  // const cert = certs[unverified.header.kid];
  // if (!cert) {
  //   throw new Error("Unable to find matching Google public certificate");
  // }
  // const decoded = jwt.verify(idToken, cert, { algorithms: ["RS256"] });
  // const projectId = process.env.FIREBASE_PROJECT_ID || decoded.aud;
  // if (!decoded.aud || decoded.aud !== projectId) {
  //   throw new Error("Invalid Firebase token audience");
  // }
  // if (decoded.iss !== `https://securetoken.google.com/${projectId}`) {
  //   throw new Error("Invalid Firebase token issuer");
  // }
  // if (!decoded.sub || !decoded.email) {
  //   throw new Error("Firebase token missing required claims");
  // }
  // return decoded;
};

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 60 * 60 * 24 * 3 * 1000,
  });
};

const cacheUser = async (user) => {
  try {
    await redis.set(
      `user:${user._id}`,
      JSON.stringify(user),
      "EX",
      60 * 60 * 24 * 3
    );
  } catch {
    // Non-fatal if Redis is unavailable
  }
};

const registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array(), data: errors.array() });
  }

  const { fullname, username, email, password, role } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().replace(/^@+/, "").toLowerCase();

  if (
    await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    })
  ) {
    return res.status(422).json({
      success: false,
      message: "User already exists with that email or username",
    });
  }
  const hasedPassword = await User.hashPassword(password);
  const { user, token } = await createUser({
    fullname: fullname.trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    hasedPassword,
    role,
  });

  setAuthCookie(res, token);
  await cacheUser(user);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
    token,
  });
};

const loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const loginInput = (
    req.body.identifier ||
    req.body.email ||
    req.body.username ||
    ""
  )
    .trim()
    .toLowerCase();
  const cleanUsername = loginInput.replace(/^@+/, "");
  const { password } = req.body;

  const user = await User.findOne({
    $or: [{ email: loginInput }, { username: cleanUsername }],
  }).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  if (!user.password) {
    return res.status(401).json({
      success: false,
      message: "This account uses Google Sign-In. Please continue with Google.",
      data: null,
    });
  }

  const matchPassword = await user.comparePassword(password);
  if (!matchPassword) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
      data: null,
    });
  }

  const token = await user.generateAuthToken();
  setAuthCookie(res, token);
  user.password = undefined;
  await cacheUser(user);

  res.status(200).json({
    success: true,
    message: "User login success.",
    data: user,
    token,
  });
};

const googleAuth = async (req, res) => {
  const { idToken, role } = req.body;
  if (!idToken) {
    return res.status(400).json({
      success: false,
      message: "Firebase ID token is required",
    });
  }

  try {
    const decoded = await verifyFirebaseIdToken(idToken);
    const normalizedEmail = decoded.email.toLowerCase();
    const displayName =
      decoded.name?.trim() || normalizedEmail.split("@")[0] || "JobSync User";

    let user = await User.findOne({
      $or: [{ googleUid: decoded.sub }, { email: normalizedEmail }],
    });

    if (user) {
      let dirty = false;
      if (!user.googleUid) {
        user.googleUid = decoded.sub;
        dirty = true;
      }
      if (!Array.isArray(user.authProviders)) {
        user.authProviders = ["local"];
      }
      if (!user.authProviders.includes("google")) {
        user.authProviders.push("google");
        dirty = true;
      }
      if (!user.avatar && decoded.picture) {
        user.avatar = decoded.picture;
        dirty = true;
      }
      if (dirty) {
        await user.save();
      }
    } else {
      const baseUsername = (
        normalizedEmail.split("@")[0].replace(/[^a-z0-9._-]/g, "") || "user"
      ).slice(0, 20);
      let candidateUsername = baseUsername.length >= 3 ? baseUsername : `${baseUsername}_js`;
      let suffix = 1;
      while (await User.exists({ username: candidateUsername })) {
        candidateUsername = `${baseUsername}${suffix}`;
        suffix += 1;
      }

      const assignedRole = role === "employer" ? "employer" : "seeker";
      user = await User.create({
        fullname: displayName.length >= 5 ? displayName : `${displayName} User`,
        username: candidateUsername,
        email: normalizedEmail,
        role: assignedRole,
        avatar: decoded.picture || "",
        authProviders: ["google"],
        googleUid: decoded.sub,
      });

      if (assignedRole === "seeker") {
        await createSeekerProfile(user);
      }
    }

    const token = await user.generateAuthToken();
    setAuthCookie(res, token);
    await cacheUser(user);

    return res.status(200).json({
      success: true,
      message: "Google authentication successful",
      data: user,
      token,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || "Google authentication failed",
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    let userData = null;
    try {
      const cached = await redis.get(`user:${req.user._id}`);
      if (cached) userData = JSON.parse(cached);
    } catch {
      userData = null;
    }

    if (!userData) {
      userData = await User.findById(req.user._id);
      if (userData) await cacheUser(userData);
    }

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile fetched",
      data: userData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateUserAccount = async (req, res) => {
  try {
    const { fullname, phone } = req.body;
    const updates = {};
    if (fullname && fullname.trim().length >= 3) {
      updates.fullname = fullname.trim();
    }
    if (phone !== undefined) {
      updates.phone = phone;
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
    });
    if (user) await cacheUser(user);
    return res.status(200).json({
      success: true,
      message: "Account updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const logoutUser = async (req, res) => {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (token) {
    await BlackListToken.create({ token });
  }
  res.clearCookie("token");

  try {
    await redis.del(`user:${req.user._id}`);
  } catch {
    // Non-fatal
  }
  res.status(200).json({
    success: true,
    message: "User logged out",
  });
};

const updateSeekerProfile = async (req, res) => {
  const { _id } = req.user;
  const { phone, skills, experience, education } = req.body;

  if (!skills || !experience || !education) {
    return res.status(400).json({
      success: false,
      message: "All feilds are required",
    });
  }
  try {
    const seeker = await seekerProfileUpdate(
      _id,
      skills,
      experience,
      education,
    );
    return res.status(200).json({
      success: true,
      message: "Seeker profile update successfully.",
      data: seeker,
    });
  } catch (error) {
    console.log(error);
    if (error instanceof Error) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSeekerProfile = async (req, res) => {
  const user_id = req.user._id;
  try {
    const profile = await seekerProfile(user_id);
    return res.status(profile ? 200 : 404).json({
      success: profile ? true : false,
      message: profile ? "Seeker profile fetched" : "Seeker Not Found",
      data: profile ? profile : null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  registerUser,
  loginUser,
  googleAuth,
  getUserProfile,
  updateUserAccount,
  logoutUser,
  updateSeekerProfile,
  getSeekerProfile,
};

import { SignJWT, jwtVerify } from "jose";

const DEFAULT_EXPIRY = "8h";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET || "dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function signJwt(payload, expiresIn = DEFAULT_EXPIRY) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecret());
}

export async function verifyJwt(token) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    
    // Check if token is expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log("[Auth] Token expired");
      return null;
    }
    
    // Check if token has required fields
    if (!payload.sub || !payload.email || !payload.position) {
      console.log("[Auth] Token missing required fields");
      return null;
    }
    
    return payload;
  } catch (error) {
    console.error("[Auth] JWT verification failed:", error.message);
    return null;
  }
}




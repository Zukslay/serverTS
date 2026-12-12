import { describe, it, expect, beforeAll} from "vitest";
import { checkPasswordHash, hashPassword, makeJWT, validateJWT, extractBearerToken } from "../auth.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });
  it("should return false for an incorrect password", async () => {
    const result = await checkPasswordHash(password2, hash1);
    expect(result).toBe(false);
  });

});

describe("JWT Creation and Validation", () => {
  const userID = "user123";
  const expiresIn = 15; // 15 seconds for testing
  const secret = "testSecretKey";
  let token: string;

  beforeAll(() => {
    token = makeJWT(userID, expiresIn, secret);
  });

  it("should validate a valid JWT", () => {
    const payload = validateJWT(token, secret);
    expect(payload.sub).toBe(userID);
  });

  it("should throw an error for an invalid JWT", () => {
    const invalidToken = token + "tampered";
    expect(() => validateJWT(invalidToken, secret)).toThrow();
  });

  it("should throw an error for an expired JWT", () => {
    const expiredToken = makeJWT(userID, -1, secret);
    expect(() => validateJWT(expiredToken, secret)).toThrow();
  });

  it("should throw an error for a JWT with an invalid secret", () => {
    expect(() => validateJWT(token, "wrongSecret")).toThrow();
  });
});

describe("bearer token extraction", () => {
  it("should extract the token from a valid Bearer header", () => {
    const authHeader = "Bearer myToken123";
    const token = extractBearerToken(authHeader);
    expect(token).toBe("myToken123")})

  it("should throw an error if the authorization header is missing", () => {
    expect(() => extractBearerToken(undefined)).toThrow("Authorization header is missing");
  });

  it("should throw an error if the authorization header does not start with 'Bearer '", () => {
    const authHeader = "Basic myToken123";
    expect(() => extractBearerToken(authHeader)).toThrow("Invalid authorization header");
  });
  
});
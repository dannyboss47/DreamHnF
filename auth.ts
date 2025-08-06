import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { Strategy as InstagramStrategy } from 'passport-instagram';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import { storage } from './storage';
import type { User } from '@shared/schema';

// Initialize passport strategies
export function initializeAuth() {
  // Local Strategy (existing email/password login)
  passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
  }, async (email, password, done) => {
    try {
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return done(null, false, { message: 'User not found' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return done(null, false, { message: 'Invalid password' });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));

  // Google OAuth Strategy
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: "/api/auth/google/callback"
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Google ID
      const existingUser = await storage.getUserBySocialId('google', profile.id);
      if (existingUser) {
        return done(null, existingUser);
      }

      // Check if user exists with same email
      const emailUser = await storage.getUserByEmail(profile.emails?.[0]?.value || '');
      if (emailUser) {
        // Link Google account to existing user
        await storage.updateUser(emailUser.id, {
          googleId: profile.id,
          profileImage: profile.photos?.[0]?.value
        });
        return done(null, emailUser);
      }

      // Create new user
      const newUser = await storage.createUser({
        username: profile.displayName || profile.emails?.[0]?.value?.split('@')[0] || '',
        email: profile.emails?.[0]?.value || '',
        password: '', // No password for OAuth users
        firstName: profile.name?.givenName || '',
        lastName: profile.name?.familyName || '',
        profileImage: profile.photos?.[0]?.value,
        googleId: profile.id,
        isHost: false
      });

      return done(null, newUser);
    } catch (error) {
      return done(error);
    }
  }));

  // Facebook OAuth Strategy
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID!,
    clientSecret: process.env.FACEBOOK_APP_SECRET!,
    callbackURL: "/api/auth/facebook/callback",
    profileFields: ['id', 'displayName', 'photos', 'email', 'name']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Facebook ID
      const existingUser = await storage.getUserBySocialId('facebook', profile.id);
      if (existingUser) {
        return done(null, existingUser);
      }

      // Check if user exists with same email
      const emailUser = await storage.getUserByEmail(profile.emails?.[0]?.value || '');
      if (emailUser) {
        // Link Facebook account to existing user
        await storage.updateUser(emailUser.id, {
          facebookId: profile.id,
          profileImage: profile.photos?.[0]?.value
        });
        return done(null, emailUser);
      }

      // Create new user
      const newUser = await storage.createUser({
        username: profile.displayName || profile.emails?.[0]?.value?.split('@')[0] || '',
        email: profile.emails?.[0]?.value || '',
        password: '', // No password for OAuth users
        firstName: profile.name?.givenName || '',
        lastName: profile.name?.familyName || '',
        profileImage: profile.photos?.[0]?.value,
        facebookId: profile.id,
        isHost: false
      });

      return done(null, newUser);
    } catch (error) {
      return done(error);
    }
  }));

  // Instagram OAuth Strategy
  passport.use(new InstagramStrategy({
    clientID: process.env.INSTAGRAM_CLIENT_ID!,
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET!,
    callbackURL: "/api/auth/instagram/callback"
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Instagram ID
      const existingUser = await storage.getUserBySocialId('instagram', profile.id);
      if (existingUser) {
        return done(null, existingUser);
      }

      // For Instagram, we don't get email, so check by username
      const usernameUser = await storage.getUserByUsername(profile.username);
      if (usernameUser) {
        // Link Instagram account to existing user
        await storage.updateUser(usernameUser.id, {
          instagramId: profile.id,
          profileImage: profile.photos?.[0]?.value
        });
        return done(null, usernameUser);
      }

      // Create new user
      const newUser = await storage.createUser({
        username: profile.username || profile.displayName || '',
        email: `${profile.username}@instagram.local`, // Placeholder email
        password: '', // No password for OAuth users
        firstName: profile.displayName?.split(' ')[0] || '',
        lastName: profile.displayName?.split(' ')[1] || '',
        profileImage: profile.photos?.[0]?.value,
        instagramId: profile.id,
        isHost: false
      });

      return done(null, newUser);
    } catch (error) {
      return done(error);
    }
  }));

  // Serialize/deserialize user for session management
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

export default passport;
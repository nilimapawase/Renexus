// @ts-ignore
import passport from 'passport';
// @ts-ignore
import { Strategy as LocalStrategy } from 'passport-local';
// @ts-ignore
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
// @ts-ignore
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
// @ts-ignore
import { Strategy as GitHubStrategy } from 'passport-github2';
// @ts-ignore
import bcrypt from 'bcryptjs';
import { prisma } from '../index';

// JWT Strategy Configuration
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  // @ts-ignore
  secretOrKey: process.env.JWT_SECRET || 'your-jwt-secret',
};

passport.use(
  new JwtStrategy(jwtOptions, async (jwtPayload: any, done: any) => {
    try {
      // Find user by ID from JWT payload
      const user = await prisma.user.findUnique({
        where: { id: jwtPayload.id },
        include: {
          tenant: true,
          userRoles: {
            include: {
              role: {
                include: {
                  rolePermissions: {
                    include: {
                      permission: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!user) {
        return done(null, false);
      }

      // Add tenantId to request for multi-tenancy
      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  })
);

// Local Strategy (username/password)
passport.use(
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password',
    },
    async (email: string, password: string, done: any) => {
      try {
        // Find user by email
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) {
          return done(null, false, { message: 'Incorrect email or password' });
        }

        // Check if user has a password (might be OAuth-only user)
        if (!user.password) {
          return done(null, false, {
            message: 'This account does not have a password. Please use OAuth login.',
          });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return done(null, false, { message: 'Incorrect email or password' });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  )
);

// Google OAuth Strategy
// @ts-ignore
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        // @ts-ignore
        clientID: process.env.GOOGLE_CLIENT_ID,
        // @ts-ignore
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        // @ts-ignore
        callbackURL: `${process.env.API_URL || 'http://localhost:3001'}/api/auth/google/callback`,
      },
      async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
          // Check if user already exists
          let user = await prisma.user.findFirst({
            where: {
              accounts: {
                some: {
                  provider: 'google',
                  providerAccountId: profile.id,
                },
              },
            },
          });

          // If no user found, check by email
          if (!user && profile.emails && profile.emails[0].value) {
            user = await prisma.user.findUnique({
              where: { email: profile.emails[0].value },
            });
          }

          // If still no user, create new user
          if (!user && profile.emails && profile.emails[0].value) {
            // Note: In a real app, you would need to handle tenant association here
            // For now, we'll assume a default tenant for OAuth signups
            
            // This logic would be replaced with proper tenant handling
            const defaultTenant = await prisma.tenant.findFirst();
            
            if (!defaultTenant) {
              return done(new Error('No tenant available for OAuth signup'), false);
            }

            user = await prisma.user.create({
              data: {
                email: profile.emails[0].value,
                firstName: profile.name?.givenName || '',
                lastName: profile.name?.familyName || '',
                avatar: profile.photos?.[0]?.value,
                tenantId: defaultTenant.id,
                accounts: {
                  create: {
                    provider: 'google',
                    providerAccountId: profile.id,
                    type: 'oauth',
                  },
                },
              },
            });
          } else if (user) {
            // User exists but may not have this account linked
            const existingAccount = await prisma.account.findUnique({
              where: {
                provider_providerAccountId: {
                  provider: 'google',
                  providerAccountId: profile.id,
                },
              },
            });

            if (!existingAccount) {
              await prisma.account.create({
                data: {
                  userId: user.id,
                  provider: 'google',
                  providerAccountId: profile.id,
                  type: 'oauth',
                },
              });
            }
          }

          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}

// GitHub OAuth Strategy
// @ts-ignore
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        // @ts-ignore
        clientID: process.env.GITHUB_CLIENT_ID,
        // @ts-ignore
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        // @ts-ignore
        callbackURL: `${process.env.API_URL || 'http://localhost:3001'}/api/auth/github/callback`,
      },
      async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
          // Similar logic to Google strategy
          let user = await prisma.user.findFirst({
            where: {
              accounts: {
                some: {
                  provider: 'github',
                  providerAccountId: profile.id,
                },
              },
            },
          });

          // If no user found, check by email
          if (!user && profile.emails && profile.emails[0].value) {
            user = await prisma.user.findUnique({
              where: { email: profile.emails[0].value },
            });
          }

          // If still no user, create new user
          if (!user && profile.emails && profile.emails[0].value) {
            // Again, assuming a default tenant for OAuth signups
            const defaultTenant = await prisma.tenant.findFirst();
            
            if (!defaultTenant) {
              return done(new Error('No tenant available for OAuth signup'), false);
            }

            const nameParts = (profile.displayName || '').split(' ');
            
            user = await prisma.user.create({
              data: {
                email: profile.emails[0].value,
                firstName: nameParts[0] || '',
                lastName: nameParts.slice(1).join(' ') || '',
                avatar: profile.photos?.[0]?.value,
                tenantId: defaultTenant.id,
                accounts: {
                  create: {
                    provider: 'github',
                    providerAccountId: profile.id,
                    type: 'oauth',
                  },
                },
              },
            });
          } else if (user) {
            // User exists but may not have this account linked
            const existingAccount = await prisma.account.findUnique({
              where: {
                provider_providerAccountId: {
                  provider: 'github',
                  providerAccountId: profile.id,
                },
              },
            });

            if (!existingAccount) {
              await prisma.account.create({
                data: {
                  userId: user.id,
                  provider: 'github',
                  providerAccountId: profile.id,
                  type: 'oauth',
                },
              });
            }
          }

          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}

export default passport; 
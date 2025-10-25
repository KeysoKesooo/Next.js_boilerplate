import bcrypt from "bcrypt";
import { auth } from "@/lib/auth";
import { UserRepository } from "@/repositories/UserRepository";
import { RegisterInput } from "@/dto/auth.dto";

export class AuthService {
  private userRepo = new UserRepository();

  // Register new user (always creates with default role from schema)
  async register(data: RegisterInput) {
    // Check if email already exists
    const existingUser = await this.userRepo.findByEmail(data.email);
    if (existingUser) {
      throw new Error("Email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user (role comes from database default, NOT user input)
    const user = await this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
    });

    // Create session
    const session = await auth.createSession(user.id, {});
    const sessionCookie = auth.createSessionCookie(session.id);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      sessionCookie,
    };
  }

  // Login user
  async login(email: string, password: string) {
    // Find user by email
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      throw new Error("Invalid email or password");
    }

    // Create session
    const session = await auth.createSession(user.id, {});
    const sessionCookie = auth.createSessionCookie(session.id);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      sessionCookie,
    };
  }

  // Logout user
  async logout(sessionId: string) {
    await auth.invalidateSession(sessionId);
    const sessionCookie = auth.createBlankSessionCookie();
    return { sessionCookie };
  }
}
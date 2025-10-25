import { NextRequest } from "next/server";
import { AuthService } from "@/services/AuthService";
import { RegisterDTO } from "@/dto/auth.dto";
import { cookies } from "next/headers";

const authService = new AuthService();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate - NO role field allowed
    const validated = RegisterDTO.parse(body);

    const { user, sessionCookie } = await authService.register(validated);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set(
      sessionCookie.name,
      sessionCookie.value,
      sessionCookie.attributes
    );

    return Response.json(
      {
        message: "User registered successfully",
        user,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return Response.json(
      { error: error.message || "Registration failed" },
      { status: 400 }
    );
  }
}
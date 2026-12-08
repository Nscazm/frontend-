import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function GET(request: NextRequest) {
	try {
		const token = request.cookies.get("token")?.value;

		if (!token) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		const secret = process.env.JWT_SECRET;

		if (!secret) {
			throw new Error("JWT_SECRET is not configured.");
		}

		const secretKey = new TextEncoder().encode(secret);

		const { payload } = await jwtVerify(token, secretKey);

		return NextResponse.json({
			message: "Authentication successful.",
			user: {
				id: payload.userId,
				email: payload.email,
			},
		});
	} catch (error) {
		console.error("Authentication error:", error);

		return NextResponse.json(
			{ message: "Invalid or expired authentication token." },
			{ status: 401 },
		);
	}
}

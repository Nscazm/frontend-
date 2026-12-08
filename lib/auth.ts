import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function getAuthenticatedUser(request: NextRequest) {
	const token = request.cookies.get("token")?.value;

	if (!token) {
		return null;
	}

	const secret = process.env.JWT_SECRET;

	if (!secret) {
		throw new Error("JWT_SECRET is not configured.");
	}

	const secretKey = new TextEncoder().encode(secret);

	try {
		const { payload } = await jwtVerify(token, secretKey);

		if (typeof payload.userId !== "number") {
			return null;
		}

		return {
			id: payload.userId,
			email: payload.email,
		};
	} catch {
		return null;
	}
}

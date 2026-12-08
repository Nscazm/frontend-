import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import db from "@/lib/db";

export async function POST(request: NextRequest) {
	try {
		let body;

		try {
			body = await request.json();
		} catch {
			return NextResponse.json(
				{ message: "Invalid or empty JSON request body." },
				{ status: 400 },
			);
		}

		const { email, password } = body;

		if (!email || !password) {
			return NextResponse.json(
				{ message: "Email and password are required." },
				{ status: 400 },
			);
		}

		if (typeof email !== "string" || typeof password !== "string") {
			return NextResponse.json(
				{ message: "Invalid login details." },
				{ status: 400 },
			);
		}

		const normalizedEmail = email.trim().toLowerCase();

		const [rows] = await db.execute(
			"SELECT id, first_name, last_name, email, password FROM users WHERE email = ?",
			[normalizedEmail],
		);

		const users = rows as {
			id: number;
			first_name: string;
			last_name: string;
			email: string;
			password: string;
		}[];

		if (users.length === 0) {
			return NextResponse.json(
				{ message: "Invalid email or password." },
				{ status: 401 },
			);
		}

		const user = users[0];

		const passwordMatch = await bcrypt.compare(password, user.password);

		if (!passwordMatch) {
			return NextResponse.json(
				{ message: "Invalid email or password." },
				{ status: 401 },
			);
		}

		const secret = process.env.JWT_SECRET;

		if (!secret) {
			throw new Error("JWT_SECRET is not configured.");
		}

		const secretKey = new TextEncoder().encode(secret);

		const token = await new SignJWT({
			userId: user.id,
			email: user.email,
		})
			.setProtectedHeader({ alg: "HS256" })
			.setIssuedAt()
			.setExpirationTime("1d")
			.sign(secretKey);

		const response = NextResponse.json({
			message: "Login successful.",
			user: {
				id: user.id,
				first_name: user.first_name,
				last_name: user.last_name,
				email: user.email,
			},
		});

		response.cookies.set("token", token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/",
			maxAge: 60 * 60 * 24,
		});

		return response;
	} catch (error) {
		console.error("Login error:", error);

		return NextResponse.json(
			{ message: "Something went wrong during login." },
			{ status: 500 },
		);
	}
}

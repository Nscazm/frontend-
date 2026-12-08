import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import type { ResultSetHeader } from "mysql2";
import { SignJWT } from "jose";

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();

		const { first_name, last_name, email, password } = body;

		if (!first_name || !last_name || !email || !password) {
			return NextResponse.json(
				{ message: "All fields are required." },
				{ status: 400 },
			);
		}

		const normalizedEmail = String(email).trim().toLowerCase();

		if (
			typeof first_name !== "string" ||
			typeof last_name !== "string" ||
			typeof email !== "string" ||
			typeof password !== "string" ||
			!normalizedEmail.includes("@") ||
			password.length < 8 ||
			password.length > 72
		) {
			return NextResponse.json(
				{
					message: "Please provide valid registration details.",
				},
				{ status: 400 },
			);
		}

		// Check if email already exists
		const [existingUsers] = await db.execute(
			"SELECT id FROM users WHERE email = ?",
			[normalizedEmail],
		);

		if ((existingUsers as unknown[]).length > 0) {
			return NextResponse.json(
				{ message: "Email is already registered." },
				{ status: 409 },
			);
		}

		// Hash password
		const hashedPassword = await bcrypt.hash(password, 12);

		// Create user
		const [result] = await db.execute<ResultSetHeader>(
			`INSERT INTO users (first_name, last_name, email, password)
			 VALUES (?, ?, ?, ?)`,
			[
				first_name.trim(),
				last_name.trim(),
				normalizedEmail,
				hashedPassword,
			],
		);

		// Generate JWT token
		const secret = process.env.JWT_SECRET;

		if (!secret) {
			throw new Error("JWT_SECRET is not configured.");
		}

		const secretKey = new TextEncoder().encode(secret);

		const token = await new SignJWT({
			userId: result.insertId,
			email: normalizedEmail,
		})
			.setProtectedHeader({ alg: "HS256" })
			.setIssuedAt()
			.setExpirationTime("1d")
			.sign(secretKey);

		// Create response
		const response = NextResponse.json(
			{
				message: "Account created successfully.",
				user: {
					id: result.insertId,
					first_name: first_name.trim(),
					last_name: last_name.trim(),
					email: normalizedEmail,
				},
			},
			{ status: 201 },
		);

		// Store authentication cookie
		response.cookies.set("token", token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/",
			maxAge: 60 * 60 * 24,
		});

		return response;
	} catch (error) {
		console.error("Registration error:", error);

		return NextResponse.json(
			{
				message: "Something went wrong during registration.",
				error:
					error instanceof Error
						? error.message
						: String(error),
			},
			{ status: 500 },
		);
	}
}

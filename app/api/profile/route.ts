import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {
	try {
		// Verify the logged-in user.
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		// Retrieve the user's information.
		const [rows] = await db.execute(
			`SELECT id, first_name, last_name, email, created_at
             FROM users
             WHERE id = ?`,
			[user.id],
		);

		const users = rows as {
			id: number;
			first_name: string;
			last_name: string;
			email: string;
			created_at: Date;
		}[];

		if (users.length === 0) {
			return NextResponse.json(
				{ message: "User not found." },
				{ status: 404 },
			);
		}

		return NextResponse.json({
			message: "Profile retrieved successfully.",
			user: users[0],
		});
	} catch (error) {
		console.error("Profile retrieval error:", error);

		return NextResponse.json(
			{
				message: "Something went wrong while retrieving your profile.",
			},
			{ status: 500 },
		);
	}
}

export async function PUT(request: NextRequest) {
	try {
		// Verify the logged-in user.
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		// Retrieve submitted information.
		const body = await request.json();

		const first_name = body.first_name?.trim();
		const last_name = body.last_name?.trim();
		const email = body.email?.trim().toLowerCase();

		// Validate required fields.
		if (!first_name || !last_name || !email) {
			return NextResponse.json(
				{ message: "All fields are required." },
				{ status: 400 },
			);
		}

		// Validate email format.
		const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!emailPattern.test(email)) {
			return NextResponse.json(
				{ message: "Please enter a valid email address." },
				{ status: 400 },
			);
		}

		// Check if another account already uses this email.
		const [existingRows] = await db.execute(
			`SELECT id FROM users WHERE email = ? AND id != ?`,
			[email, user.id],
		);

		const existingUsers = existingRows as { id: number }[];

		if (existingUsers.length > 0) {
			return NextResponse.json(
				{
					message: "This email address is already registered.",
				},
				{ status: 409 },
			);
		}

		// Update the user's information.
		await db.execute(
			`UPDATE users
             SET first_name = ?, last_name = ?, email = ?
             WHERE id = ?`,
			[first_name, last_name, email, user.id],
		);

		return NextResponse.json({
			message: "Profile updated successfully.",
			user: {
				id: user.id,
				first_name,
				last_name,
				email,
			},
		});
	} catch (error) {
		console.error("Profile update error:", error);

		return NextResponse.json(
			{
				message: "Something went wrong while updating your profile.",
			},
			{ status: 500 },
		);
	}
}

export async function PATCH(request: NextRequest) {
	try {
		// Verify the logged-in user.
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		// Get submitted passwords.
		const body = await request.json();

		const currentPassword = body.currentPassword;
		const newPassword = body.newPassword;
		const confirmPassword = body.confirmPassword;

		// Validate required fields.
		if (!currentPassword || !newPassword || !confirmPassword) {
			return NextResponse.json(
				{ message: "All password fields are required." },
				{ status: 400 },
			);
		}

		// Check if new passwords match.
		if (newPassword !== confirmPassword) {
			return NextResponse.json(
				{ message: "New passwords do not match." },
				{ status: 400 },
			);
		}

		// Validate new password length.
		if (newPassword.length < 8) {
			return NextResponse.json(
				{
					message: "New password must contain at least 8 characters.",
				},
				{ status: 400 },
			);
		}

		// Retrieve the user's current password hash.
		const [rows] = await db.execute(
			`SELECT password FROM users WHERE id = ?`,
			[user.id],
		);

		const users = rows as { password: string }[];

		if (users.length === 0) {
			return NextResponse.json(
				{ message: "User not found." },
				{ status: 404 },
			);
		}

		// Verify current password.
		const passwordMatches = await bcrypt.compare(
			currentPassword,
			users[0].password,
		);

		if (!passwordMatches) {
			return NextResponse.json(
				{ message: "Current password is incorrect." },
				{ status: 400 },
			);
		}

		// Hash the new password.
		const hashedPassword = await bcrypt.hash(newPassword, 12);

		// Update the database.
		await db.execute(`UPDATE users SET password = ? WHERE id = ?`, [
			hashedPassword,
			user.id,
		]);

		return NextResponse.json({
			message: "Password updated successfully.",
		});
	} catch (error) {
		console.error("Password update error:", error);

		return NextResponse.json(
			{
				message: "Something went wrong while updating your password.",
			},
			{ status: 500 },
		);
	}
}

export async function DELETE(request: NextRequest) {
	try {
		// Verify the authenticated user.
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		// Get confirmation details.
		const body = await request.json();

		const currentPassword = body.currentPassword;
		const confirmation = body.confirmation;

		if (!currentPassword || !confirmation) {
			return NextResponse.json(
				{ message: "Password and confirmation are required." },
				{ status: 400 },
			);
		}

		// Require the user to type DELETE.
		if (confirmation !== "DELETE") {
			return NextResponse.json(
				{
					message: "Please type DELETE to confirm account deletion.",
				},
				{ status: 400 },
			);
		}

		// Retrieve the user's password hash.
		const [rows] = await db.execute(
			`SELECT password FROM users WHERE id = ?`,
			[user.id],
		);

		const users = rows as { password: string }[];

		if (users.length === 0) {
			return NextResponse.json(
				{ message: "User not found." },
				{ status: 404 },
			);
		}

		// Verify the current password.
		const passwordMatches = await bcrypt.compare(
			currentPassword,
			users[0].password,
		);

		if (!passwordMatches) {
			return NextResponse.json(
				{ message: "Incorrect password." },
				{ status: 400 },
			);
		}

		// Delete the user's account.
		await db.execute(`DELETE FROM users WHERE id = ?`, [user.id]);

		// Clear the authentication cookie.
		const response = NextResponse.json({
			message: "Your account has been deleted successfully.",
		});

		response.cookies.set("token", "", {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/",
			expires: new Date(0),
		});

		return response;
	} catch (error) {
		console.error("Account deletion error:", error);

		return NextResponse.json(
			{
				message: "Something went wrong while deleting your account.",
			},
			{ status: 500 },
		);
	}
}

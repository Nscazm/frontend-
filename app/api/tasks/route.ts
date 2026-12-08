import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

interface Task extends RowDataPacket {
	id: number;
	user_id: number;
	title: string;
	description: string;
	category: string;
	completed: number;
	created_at: Date;
	updated_at: Date;
}

export async function GET(request: NextRequest) {
	try {
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		const [rows] = await db.execute<Task[]>(
			`SELECT id, user_id, title, description, category, completed, created_at, updated_at
			 FROM tasks
			 WHERE user_id = ?
			 ORDER BY created_at DESC`,
			[user.id],
		);

		return NextResponse.json({
			message: "Tasks retrieved successfully.",
			tasks: rows.map((task) => ({
				...task,
				completed: Boolean(task.completed),
			})),
		});
	} catch (error) {
		console.error("Get tasks error:", error);

		return NextResponse.json(
			{ message: "Something went wrong while retrieving tasks." },
			{ status: 500 },
		);
	}
}

export async function POST(request: NextRequest) {
	try {
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		let body;

		try {
			body = await request.json();
		} catch {
			return NextResponse.json(
				{ message: "Invalid or empty JSON request body." },
				{ status: 400 },
			);
		}

		const { title, description, category } = body;

		if (
			typeof title !== "string" ||
			typeof description !== "string" ||
			!title.trim() ||
			!description.trim()
		) {
			return NextResponse.json(
				{ message: "Title and description are required." },
				{ status: 400 },
			);
		}

		if (title.trim().length > 255) {
			return NextResponse.json(
				{ message: "Task title cannot exceed 255 characters." },
				{ status: 400 },
			);
		}

		const allowedCategories = ["School", "Work", "Personal", "Others"];

		if (
			typeof category !== "string" ||
			!allowedCategories.includes(category)
		) {
			return NextResponse.json(
				{ message: "Please select a valid task category." },
				{ status: 400 },
			);
		}

		const [result] = await db.execute<ResultSetHeader>(
			`INSERT INTO tasks (user_id, title, description, category)
			 VALUES (?, ?, ?, ?)`,
			[user.id, title.trim(), description.trim(), category],
		);

		return NextResponse.json(
			{
				message: "Task created successfully.",
				task: {
					id: result.insertId,
					user_id: user.id,
					title: title.trim(),
					description: description.trim(),
					category,
					completed: false,
				},
			},
			{ status: 201 },
		);
	} catch (error) {
		console.error("Create task error:", error);

		return NextResponse.json(
			{ message: "Something went wrong while creating the task." },
			{ status: 500 },
		);
	}
}

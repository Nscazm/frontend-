import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import db from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
	try {
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		const { id } = await context.params;
		const taskId = Number(id);

		if (!Number.isSafeInteger(taskId) || taskId <= 0) {
			return NextResponse.json(
				{ message: "Invalid task ID." },
				{ status: 400 },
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

		const { title, description, category, completed } = body;

		const allowedCategories = ["School", "Work", "Personal", "Others"];

		if (
			typeof title !== "string" ||
			typeof description !== "string" ||
			typeof category !== "string" ||
			typeof completed !== "boolean" ||
			!title.trim() ||
			!description.trim() ||
			title.trim().length > 255 ||
			!allowedCategories.includes(category)
		) {
			return NextResponse.json(
				{ message: "Please provide valid task details." },
				{ status: 400 },
			);
		}

		const [result] = await db.execute<ResultSetHeader>(
			`UPDATE tasks
			 SET title = ?, description = ?, category = ?, completed = ?
			 WHERE id = ? AND user_id = ?`,
			[
				title.trim(),
				description.trim(),
				category,
				completed,
				taskId,
				user.id,
			],
		);

		if (result.affectedRows === 0) {
			return NextResponse.json(
				{ message: "Task not found." },
				{ status: 404 },
			);
		}

		return NextResponse.json({
			message: "Task updated successfully.",
			task: {
				id: taskId,
				user_id: user.id,
				title: title.trim(),
				description: description.trim(),
				category,
				completed,
			},
		});
	} catch (error) {
		console.error("Update task error:", error);

		return NextResponse.json(
			{ message: "Something went wrong while updating the task." },
			{ status: 500 },
		);
	}
}

export async function DELETE(request: NextRequest, context: RouteContext) {
	try {
		const user = await getAuthenticatedUser(request);

		if (!user) {
			return NextResponse.json(
				{ message: "Unauthorized. Please log in." },
				{ status: 401 },
			);
		}

		const { id } = await context.params;
		const taskId = Number(id);

		if (!Number.isSafeInteger(taskId) || taskId <= 0) {
			return NextResponse.json(
				{ message: "Invalid task ID." },
				{ status: 400 },
			);
		}

		const [result] = await db.execute<ResultSetHeader>(
			`DELETE FROM tasks
			 WHERE id = ? AND user_id = ?`,
			[taskId, user.id],
		);

		if (result.affectedRows === 0) {
			return NextResponse.json(
				{ message: "Task not found." },
				{ status: 404 },
			);
		}

		return NextResponse.json({
			message: "Task deleted successfully.",
		});
	} catch (error) {
		console.error("Delete task error:", error);

		return NextResponse.json(
			{ message: "Something went wrong while deleting the task." },
			{ status: 500 },
		);
	}
}

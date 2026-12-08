"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./dashboard.module.css";

interface User {
	id: number;
	email: string;
}

interface Task {
	id: number;
	title: string;
	description: string;
	category: string;
	completed: boolean;
}

export default function Dashboard() {
	const router = useRouter();

	const [user, setUser] = useState<User | null>(null);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		async function loadDashboard() {
			try {
				// Verify authentication
				const authResponse = await fetch("/api/auth/me", {
					method: "GET",
					credentials: "include",
					cache: "no-store",
				});

				const authData = await authResponse.json();

				if (!authResponse.ok) {
					router.replace("/login");
					return;
				}

				setUser(authData.user);

				// Retrieve user's tasks
				const taskResponse = await fetch("/api/tasks", {
					method: "GET",
					credentials: "include",
					cache: "no-store",
				});

				const taskData = await taskResponse.json();

				if (!taskResponse.ok) {
					throw new Error(
						taskData.message ||
							"Failed to retrieve tasks.",
					);
				}

				setTasks(taskData.tasks);
			} catch (error) {
				console.error("Dashboard error:", error);
				setError("Unable to load dashboard information.");
			} finally {
				setLoading(false);
			}
		}

		loadDashboard();
	}, [router]);

	if (loading) {
		return <main className={styles.loading}>Loading dashboard...</main>;
	}

	if (!user) {
		return (
			<main className={styles.loading}>
				{error || "Unable to load user information."}
			</main>
		);
	}

	// Calculate task statistics
	const totalTasks = tasks.length;
	const completedTasks = tasks.filter((task) => task.completed).length;
	const pendingTasks = totalTasks - completedTasks;

	const completionRate =
		totalTasks > 0
			? Math.round((completedTasks / totalTasks) * 100)
			: 0;

	const categories = ["School", "Work", "Personal", "Others"];

	return (
		<main className={styles.main}>
			<div className={styles.container}>
				<section className={styles.header}>
					<h1>Welcome to Task Buddy!</h1>
					<p>Your Tasks, Your Goals, Your Progress.</p>
					<p>Logged in as: {user.email}</p>
				</section>

				{error && <p className={styles.error}>{error}</p>}

				<section className={styles.statistics}>
					<div className={styles.statCard}>
						<h3>Total Tasks</h3>
						<p>{totalTasks}</p>
					</div>

					<div className={styles.statCard}>
						<h3>Completed Tasks</h3>
						<p>{completedTasks}</p>
					</div>

					<div className={styles.statCard}>
						<h3>Pending Tasks</h3>
						<p>{pendingTasks}</p>
					</div>

					<div className={styles.statCard}>
						<h3>Completion Rate</h3>
						<p>{completionRate}%</p>
					</div>
				</section>

				<section className={styles.categorySection}>
					<h2>Tasks by Category</h2>

					<div className={styles.categoryGrid}>
						{categories.map((category) => {
							const count = tasks.filter(
								(task) =>
									task.category ===
									category,
							).length;

							return (
								<div
									className={
										styles.categoryCard
									}
									key={category}
								>
									<h3>{category}</h3>
									<p>{count}</p>
								</div>
							);
						})}
					</div>
				</section>

				<section className={styles.progressSection}>
					<h2>Overall Progress</h2>

					<div className={styles.progressBar}>
						<div
							className={styles.progressFill}
							style={{
								width: `${completionRate}%`,
							}}
						/>
					</div>

					<p>{completionRate}% of your tasks completed</p>
				</section>

				<section className={styles.notification}>
					<h2>Notifications</h2>
					<p>You currently have no new notifications.</p>
				</section>
			</div>
		</main>
	);
}

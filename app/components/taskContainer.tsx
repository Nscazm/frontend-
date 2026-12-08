"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./css/taskContainer.module.css";

type ActiveComponent = "create" | "view" | "update" | "delete";

interface Task {
	id: number;
	title: string;
	description: string;
	category: string;
	completed: boolean;
}

interface CreateProps {
	createTask: (task: Omit<Task, "id" | "completed">) => Promise<void>;
}

interface ViewProps {
	tasks: Task[];
	setSelectedTask: (task: Task) => void;
	setActiveComponent: (component: ActiveComponent) => void;
	updateTask: (updatedTask: Task) => Promise<void>;
}
interface UpdateProps {
	task: Task;
	updateTask: (updatedTask: Task) => Promise<void>;
}

interface DeleteProps {
	tasks: Task[];
	deleteTask: (id: number) => Promise<void>;
}

export default function TaskContainer() {
	const router = useRouter();

	const [activeComponent, setActiveComponent] =
		useState<ActiveComponent>("create");

	const [tasks, setTasks] = useState<Task[]>([]);
	const [selectedTask, setSelectedTask] = useState<Task | null>(null);

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		async function fetchTasks() {
			try {
				const response = await fetch("/api/tasks", {
					method: "GET",
					credentials: "include",
				});

				const data = await response.json();

				if (response.status === 401) {
					router.replace("/login");
					return;
				}

				if (!response.ok) {
					setError(
						data.message || "Failed to retrieve tasks.",
					);
					return;
				}

				setTasks(data.tasks);
			} catch {
				setError("Unable to connect to the server.");
			} finally {
				setLoading(false);
			}
		}

		fetchTasks();
	}, [router]);

	async function createTask(task: Omit<Task, "id" | "completed">) {
		try {
			const response = await fetch("/api/tasks", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					title: task.title,
					description: task.description,
					category: task.category,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to create task.",
				);
			}

			setTasks((previousTasks) => [...previousTasks, data.task]);

			setActiveComponent("view");
		} catch (error) {
			throw error;
		}
	}

	async function updateTask(updatedTask: Task) {
		try {
			const response = await fetch(`/api/tasks/${updatedTask.id}`, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					title: updatedTask.title,
					description: updatedTask.description,
					category: updatedTask.category,
					completed: updatedTask.completed,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to update task.",
				);
			}

			setTasks((previousTasks) =>
				previousTasks.map((task) =>
					task.id === updatedTask.id ? data.task : task,
				),
			);

			setSelectedTask(null);
			setActiveComponent("view");
		} catch (error) {
			throw error;
		}
	}

	async function deleteTask(id: number) {
		try {
			const response = await fetch(`/api/tasks/${id}`, {
				method: "DELETE",
				credentials: "include",
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to delete task.",
				);
			}

			setTasks((previousTasks) =>
				previousTasks.filter((task) => task.id !== id),
			);
		} catch (error) {
			throw error;
		}
	}

	if (loading) {
		return <main>Loading tasks...</main>;
	}

	if (error) {
		return <main>{error}</main>;
	}

	return (
		<main className={styles.main}>
			<div className={styles.container}>
				<Link href="/dashboard" className={styles.backButton}>
					← Back to Dashboard
				</Link>

				<header className={styles.header}>
					<h1>Task Buddy</h1>
					<p>Your Tasks, Your Goals, Your Progress.</p>
				</header>

				<nav className={styles.navigation}>
					<button
						className={
							activeComponent === "create"
								? styles.active
								: ""
						}
						onClick={() => setActiveComponent("create")}
					>
						Create
					</button>

					<button
						className={
							activeComponent === "view"
								? styles.active
								: ""
						}
						onClick={() => setActiveComponent("view")}
					>
						View
					</button>

					<button
						className={
							activeComponent === "delete"
								? styles.active
								: ""
						}
						onClick={() => setActiveComponent("delete")}
					>
						Delete
					</button>
				</nav>

				<section className={styles.content}>
					{activeComponent === "create" && (
						<Create createTask={createTask} />
					)}

					{activeComponent === "view" && (
						<View
							tasks={tasks}
							setSelectedTask={setSelectedTask}
							setActiveComponent={
								setActiveComponent
							}
							updateTask={updateTask}
						/>
					)}

					{activeComponent === "update" && selectedTask && (
						<Update
							task={selectedTask}
							updateTask={updateTask}
						/>
					)}

					{activeComponent === "delete" && (
						<Delete
							tasks={tasks}
							deleteTask={deleteTask}
						/>
					)}
				</section>
			</div>
		</main>
	);
}

function Create({ createTask }: CreateProps) {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [category, setCategory] = useState("Others");

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!title.trim() || !description.trim()) {
			return;
		}

		setLoading(true);
		setError("");

		try {
			await createTask({
				title,
				description,
				category,
			});

			setTitle("");
			setDescription("");
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<form className={styles.form} onSubmit={handleSubmit}>
			<h2>Create Task</h2>

			<input
				type="text"
				placeholder="Name of Task"
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				required
			/>

			<textarea
				placeholder="Task Description"
				value={description}
				onChange={(event) => setDescription(event.target.value)}
				required
			/>

			<select
				value={category}
				onChange={(e) => setCategory(e.target.value)}
			>
				<option value="School">School</option>
				<option value="Work">Work</option>
				<option value="Personal">Personal</option>
				<option value="Others">Others</option>
			</select>

			{error && <p>{error}</p>}

			<button type="submit" disabled={loading}>
				{loading ? "Creating..." : "Create Task"}
			</button>
		</form>
	);
}

function View({
	tasks,
	setSelectedTask,
	setActiveComponent,
	updateTask,
}: ViewProps) {
	const [loadingId, setLoadingId] = useState<number | null>(null);

	const [categoryFilter, setCategoryFilter] = useState("All");
	const [statusFilter, setStatusFilter] = useState("All");
	const [search, setSearch] = useState("");

	const filteredTasks = tasks.filter((task) => {
		const matchesCategory =
			categoryFilter === "All" || task.category === categoryFilter;

		const matchesStatus =
			statusFilter === "All" ||
			(statusFilter === "Completed" && task.completed) ||
			(statusFilter === "Not Completed" && !task.completed);

		const matchesSearch = task.title
			.toLowerCase()
			.includes(search.toLowerCase());

		return matchesCategory && matchesStatus && matchesSearch;
	});

	async function toggleCompletion(task: Task) {
		setLoadingId(task.id);

		try {
			await updateTask({
				...task,
				completed: !task.completed,
			});
		} catch (error) {
			console.error("Failed to update task status:", error);
		} finally {
			setLoadingId(null);
		}
	}

	return (
		<div className={styles.taskList}>
			<div className={styles.filters}>
				<input
					type="text"
					placeholder="Search tasks..."
					value={search}
					onChange={(event) =>
						setSearch(event.target.value)
					}
				/>

				<select
					value={categoryFilter}
					onChange={(event) =>
						setCategoryFilter(event.target.value)
					}
				>
					<option value="All">All Categories</option>
					<option value="School">School</option>
					<option value="Work">Work</option>
					<option value="Personal">Personal</option>
					<option value="Others">Others</option>
				</select>

				<select
					value={statusFilter}
					onChange={(event) =>
						setStatusFilter(event.target.value)
					}
				>
					<option value="All">All Statuses</option>
					<option value="Completed">Completed</option>
					<option value="Not Completed">
						Not Completed
					</option>
				</select>
			</div>

			{filteredTasks.length === 0 ? (
				<p className={styles.emptyState}>
					No matching tasks found.
				</p>
			) : (
				filteredTasks.map((task) => (
					<div className={styles.taskCard} key={task.id}>
						<div className={styles.taskInfo}>
							<h3>{task.title}</h3>
							<p>{task.description}</p>
							<p>Category: {task.category}</p>
							<p>
								Status:{" "}
								{task.completed
									? "Completed"
									: "Not Completed"}
							</p>
						</div>

						<div className={styles.taskActions}>
							<button
								type="button"
								onClick={() =>
									toggleCompletion(task)
								}
								disabled={loadingId === task.id}
							>
								{loadingId === task.id
									? "Updating..."
									: task.completed
										? "Mark as Not Completed"
										: "Mark as Completed"}
							</button>

							<button
								type="button"
								onClick={() => {
									setSelectedTask(task);
									setActiveComponent(
										"update",
									);
								}}
							>
								Edit
							</button>
						</div>
					</div>
				))
			)}
		</div>
	);
}

function Update({ task, updateTask }: UpdateProps) {
	const [title, setTitle] = useState(task.title);
	const [description, setDescription] = useState(task.description);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [category, setCategory] = useState(task.category);
	const [completed, setCompleted] = useState(task.completed);

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!title.trim() || !description.trim()) {
			return;
		}

		setLoading(true);
		setError("");

		try {
			await updateTask({
				...task,
				title,
				description,
				category,
				completed,
			});
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<form className={styles.form} onSubmit={handleSubmit}>
			<h2>Update Task</h2>

			<input
				type="text"
				placeholder="Name of Task"
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				required
			/>

			<textarea
				placeholder="Task Description"
				value={description}
				onChange={(event) => setDescription(event.target.value)}
				required
			/>

			<select
				value={category}
				onChange={(event) => setCategory(event.target.value)}
			>
				<option value="School">School</option>
				<option value="Work">Work</option>
				<option value="Personal">Personal</option>
				<option value="Others">Others</option>
			</select>

			<select
				value={completed ? "completed" : "pending"}
				onChange={(event) =>
					setCompleted(event.target.value === "completed")
				}
			>
				<option value="pending">Not Completed</option>
				<option value="completed">Completed</option>
			</select>

			{error && <p>{error}</p>}

			<button type="submit" disabled={loading}>
				{loading ? "Saving..." : "Save Changes"}
			</button>
		</form>
	);
}
function Delete({ tasks, deleteTask }: DeleteProps) {
	const [loadingId, setLoadingId] = useState<number | null>(null);
	const [error, setError] = useState("");

	async function handleDelete(id: number) {
		setLoadingId(id);
		setError("");

		try {
			await deleteTask(id);
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: "Failed to delete task.",
			);
		} finally {
			setLoadingId(null);
		}
	}

	return (
		<div className={styles.taskList}>
			<h2>Delete Tasks</h2>

			{error && <p>{error}</p>}

			{tasks.length === 0 ? (
				<p className={styles.emptyState}>
					No tasks available to delete.
				</p>
			) : (
				tasks.map((task) => (
					<div className={styles.taskCard} key={task.id}>
						<div className={styles.taskInfo}>
							<h3>{task.title}</h3>
							<p>{task.description}</p>
						</div>

						<div className={styles.taskActions}>
							<button
								className={styles.deleteButton}
								onClick={() =>
									handleDelete(task.id)
								}
								disabled={loadingId === task.id}
							>
								{loadingId === task.id
									? "Deleting..."
									: "Delete"}
							</button>
						</div>
					</div>
				))
			)}
		</div>
	);
}

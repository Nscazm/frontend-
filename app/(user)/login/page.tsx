"use client";

import styles from "./login.module.css";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
	const router = useRouter();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		setError("");
		setLoading(true);

		try {
			const response = await fetch("/api/auth/login", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					email,
					password,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				setError(data.message || "Login failed.");
				return;
			}

			router.push("/dashboard");
			router.refresh();
		} catch {
			setError(
				"Unable to connect to the server. Please try again.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<main className={styles.main}>
			<div className={styles.container}>
				<h1>Welcome to Task Buddy</h1>
				<p>Your Tasks, Your Goals, Your Progress.</p>

				<form onSubmit={handleLogin}>
					<input
						type="email"
						placeholder="Email"
						value={email}
						onChange={(event) =>
							setEmail(event.target.value)
						}
						required
					/>

					<input
						type="password"
						placeholder="Password"
						value={password}
						onChange={(event) =>
							setPassword(event.target.value)
						}
						required
					/>

					{error && <p className={styles.error}>{error}</p>}

					<button type="submit" disabled={loading}>
						{loading ? "Logging In..." : "Log In"}
					</button>
				</form>

				<p>
					You don&apos;t have an account?
					<span>
						<Link href="/signup"> Sign Up Here</Link>
					</span>
				</p>
			</div>
		</main>
	);
}

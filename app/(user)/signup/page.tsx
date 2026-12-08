"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./signup.module.css";
import Link from "next/link";

export default function Signup() {
	const router = useRouter();

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		setError("");

		// Check if passwords match
		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			return;
		}

		// Check password length
		if (password.length < 8) {
			setError("Password must be at least 8 characters.");
			return;
		}

		try {
			setLoading(true);

			const response = await fetch("/api/auth/register", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					first_name: firstName,
					last_name: lastName,
					email: email,
					password: password,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				setError(data.message || "Registration failed.");
				return;
			}

			// Redirect to login after successful registration
			router.push("/dashboard");
		} catch (error) {
			console.error("Signup error:", error);
			setError("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	}

	return (
		<main className={styles.main}>
			<div className={styles.container}>
				<h1>Welcome to Task Buddy</h1>
				<p>Your Tasks, Your Goals, Your Progress.</p>

				<form onSubmit={handleSignup}>
					<div className={styles.wrapper}>
						<input
							type="text"
							placeholder="First Name"
							value={firstName}
							onChange={(e) =>
								setFirstName(e.target.value)
							}
							required
						/>

						<input
							type="text"
							placeholder="Last Name"
							value={lastName}
							onChange={(e) =>
								setLastName(e.target.value)
							}
							required
						/>
					</div>

					<input
						type="email"
						placeholder="Email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required
					/>

					<input
						type="password"
						placeholder="Password"
						value={password}
						onChange={(e) =>
							setPassword(e.target.value)
						}
						required
					/>

					<input
						type="password"
						placeholder="Confirm Password"
						value={confirmPassword}
						onChange={(e) =>
							setConfirmPassword(e.target.value)
						}
						required
					/>

					{error && <p className={styles.error}>{error}</p>}

					<button type="submit" disabled={loading}>
						{loading
							? "Creating Account..."
							: "Sign Up"}
					</button>
				</form>

				<p>
					Already have an account?
					<span>
						<Link href="/login">Log In Here</Link>
					</span>
				</p>
			</div>
		</main>
	);
}

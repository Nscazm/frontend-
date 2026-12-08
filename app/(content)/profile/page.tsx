"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";

interface User {
	id: number;
	first_name: string;
	last_name: string;
	email: string;
	created_at: string;
}

export default function Profile() {
	const router = useRouter();

	const [user, setUser] = useState<User | null>(null);

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");

	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const [passwordLoading, setPasswordLoading] = useState(false);
	const [passwordError, setPasswordError] = useState("");
	const [passwordSuccess, setPasswordSuccess] = useState("");

	const [deletePassword, setDeletePassword] = useState("");
	const [deleteConfirmation, setDeleteConfirmation] = useState("");

	const [deleteLoading, setDeleteLoading] = useState(false);
	const [deleteError, setDeleteError] = useState("");

	const [showDeleteConfirmation, setShowDeleteConfirmation] =
		useState(false);

	useEffect(() => {
		async function fetchProfile() {
			try {
				const response = await fetch("/api/profile", {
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
						data.message ||
							"Failed to retrieve profile.",
					);
					return;
				}

				setUser(data.user);

				setFirstName(data.user.first_name);
				setLastName(data.user.last_name);
				setEmail(data.user.email);
			} catch {
				setError("Unable to connect to the server.");
			} finally {
				setLoading(false);
			}
		}

		fetchProfile();
	}, [router]);

	async function handlePasswordUpdate(
		event: React.FormEvent<HTMLFormElement>,
	) {
		event.preventDefault();

		setPasswordLoading(true);
		setPasswordError("");
		setPasswordSuccess("");

		try {
			const response = await fetch("/api/profile", {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					currentPassword,
					newPassword,
					confirmPassword,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to update password.",
				);
			}

			setPasswordSuccess(data.message);

			// Clear password fields after successful update.
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		} catch (error) {
			setPasswordError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setPasswordLoading(false);
		}
	}

	async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		setSaving(true);
		setError("");
		setSuccess("");

		try {
			const response = await fetch("/api/profile", {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					first_name: firstName,
					last_name: lastName,
					email,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to update profile.",
				);
			}

			setUser((previousUser) =>
				previousUser ? { ...previousUser, ...data.user } : null,
			);

			setSuccess(data.message);
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setSaving(false);
		}
	}

	async function handleDeleteAccount(
		event: React.FormEvent<HTMLFormElement>,
	) {
		event.preventDefault();

		setDeleteLoading(true);
		setDeleteError("");

		try {
			const response = await fetch("/api/profile", {
				method: "DELETE",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({
					currentPassword: deletePassword,
					confirmation: deleteConfirmation,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message || "Failed to delete account.",
				);
			}

			// Redirect after successful deletion.
			router.replace("/login");
			router.refresh();
		} catch (error) {
			setDeleteError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setDeleteLoading(false);
		}
	}

	if (loading) {
		return <main className={styles.main}>Loading profile...</main>;
	}

	if (!user) {
		return (
			<main className={styles.main}>
				{error || "Profile information unavailable."}
			</main>
		);
	}

	return (
		<main className={styles.main}>
			<header className={styles.header}>
				<button
					type="button"
					className={styles.backButton}
					onClick={() => router.push("/dashboard")}
				>
					← Back to Dashboard
				</button>

				<h1>My Profile</h1>
				<p>
					Manage your account information and security
					settings.
				</p>
			</header>

			<section className={styles.section}>
				<h2>Account Information</h2>

				<form onSubmit={handleUpdate}>
					<div>
						<label htmlFor="firstName">
							First Name
						</label>

						<input
							id="firstName"
							type="text"
							value={firstName}
							onChange={(event) =>
								setFirstName(event.target.value)
							}
							required
						/>
					</div>

					<div>
						<label htmlFor="lastName">Last Name</label>

						<input
							id="lastName"
							type="text"
							value={lastName}
							onChange={(event) =>
								setLastName(event.target.value)
							}
							required
						/>
					</div>

					<div>
						<label htmlFor="email">Email Address</label>

						<input
							id="email"
							type="email"
							value={email}
							onChange={(event) =>
								setEmail(event.target.value)
							}
							required
						/>
					</div>

					{error && <p>{error}</p>}
					{success && <p>{success}</p>}

					<button type="submit" disabled={saving}>
						{saving ? "Saving..." : "Save Changes"}
					</button>
				</form>
			</section>

			<section className={styles.section}>
				<h2>Change Password</h2>

				<form onSubmit={handlePasswordUpdate}>
					<div>
						<label htmlFor="currentPassword">
							Current Password
						</label>

						<input
							id="currentPassword"
							type="password"
							value={currentPassword}
							onChange={(event) =>
								setCurrentPassword(
									event.target.value,
								)
							}
							required
						/>
					</div>

					<div>
						<label htmlFor="newPassword">
							New Password
						</label>

						<input
							id="newPassword"
							type="password"
							value={newPassword}
							onChange={(event) =>
								setNewPassword(
									event.target.value,
								)
							}
							minLength={8}
							required
						/>
					</div>

					<div>
						<label htmlFor="confirmPassword">
							Confirm New Password
						</label>

						<input
							id="confirmPassword"
							type="password"
							value={confirmPassword}
							onChange={(event) =>
								setConfirmPassword(
									event.target.value,
								)
							}
							minLength={8}
							required
						/>
					</div>

					{passwordError && <p>{passwordError}</p>}

					{passwordSuccess && <p>{passwordSuccess}</p>}

					<button type="submit" disabled={passwordLoading}>
						{passwordLoading
							? "Updating..."
							: "Update Password"}
					</button>
				</form>
			</section>

			<section className={`${styles.section} ${styles.dangerZone}`}>
				<h2>Danger Zone</h2>

				<p>
					Deleting your account is permanent. Your account
					information and all associated tasks will be
					deleted.
				</p>

				<form
					id="deleteAccountForm"
					onSubmit={handleDeleteAccount}
				>
					<div>
						<label htmlFor="deletePassword">
							Current Password
						</label>

						<input
							id="deletePassword"
							type="password"
							value={deletePassword}
							onChange={(event) =>
								setDeletePassword(
									event.target.value,
								)
							}
							required
						/>
					</div>

					<div>
						<label htmlFor="deleteConfirmation">
							Type DELETE to confirm
						</label>

						<input
							id="deleteConfirmation"
							type="text"
							value={deleteConfirmation}
							onChange={(event) =>
								setDeleteConfirmation(
									event.target.value,
								)
							}
							placeholder="DELETE"
							required
						/>
					</div>

					{deleteError && <p>{deleteError}</p>}

					<button
						type="button"
						disabled={deleteLoading}
						onClick={() =>
							setShowDeleteConfirmation(true)
						}
					>
						Delete My Account
					</button>
				</form>
			</section>
			{showDeleteConfirmation && (
				<div className={styles.modalOverlay}>
					<div className={styles.modal}>
						<div className={styles.modalIcon}>!</div>

						<h2>Confirm Account Deletion</h2>

						<p>
							Are you absolutely sure you want to
							delete your account? This action
							cannot be undone.
						</p>

						<div className={styles.modalButtons}>
							<button
								type="button"
								className={styles.cancelButton}
								onClick={() =>
									setShowDeleteConfirmation(
										false,
									)
								}
							>
								Cancel
							</button>

							<button
								type="button"
								className={styles.confirmButton}
								disabled={deleteLoading}
								onClick={() => {
									const form =
										document.getElementById(
											"deleteAccountForm",
										) as HTMLFormElement | null;

									form?.requestSubmit();
								}}
							>
								{deleteLoading
									? "Deleting..."
									: "Confirm Deletion"}
							</button>
						</div>
					</div>
				</div>
			)}
		</main>
	);
}

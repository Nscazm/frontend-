"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./css/navbar.module.css";

export default function Navbar() {
	const router = useRouter();

	async function handleLogout() {
		try {
			const response = await fetch("/api/auth/logout", {
				method: "POST",
				credentials: "include",
			});

			if (!response.ok) {
				console.error("Logout failed.");
				return;
			}

			router.replace("/login");
			router.refresh();
		} catch (error) {
			console.error("Unable to log out:", error);
		}
	}

	return (
		<header className={styles.header}>
			<h1 className={styles.logo}>
				Task<span>Buddy</span>
			</h1>

			<nav className={styles.navigation}>
				<Link href="/task">Task</Link>
				<Link href="/profile">Profile</Link>

				<button type="button" onClick={handleLogout}>
					Log Out
				</button>
			</nav>
		</header>
	);
}

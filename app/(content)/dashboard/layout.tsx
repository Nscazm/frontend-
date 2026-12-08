import Navbar from "@/app/components/navbar";
import type { ReactNode } from "react";
interface LayoutProps {
	children: ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
	return (
		<div>
			<Navbar />
			{children}
		</div>
	);
}

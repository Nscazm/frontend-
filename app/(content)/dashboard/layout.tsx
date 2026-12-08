import Navbar from "@/app/components/navbar";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
	return (
		<div>
			<Navbar />
			{children}
		</div>
	);
}

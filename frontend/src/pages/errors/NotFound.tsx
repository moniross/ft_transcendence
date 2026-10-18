import { Badge } from "@/components/ui";

export const NotFound = () => {
	return (
		<div>
			<div className="flex flex-col items-center justify-center gap-6 px-4 py-24 text-center md:py-32">
				<Badge variant="error">Error 404</Badge>

				<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-5xl lg:text-6xl">
					Page not found
				</h1>

				<p className="max-w-md text-sm text-text-secondary md:text-base lg:text-lg">
					The page you are looking for does not exist or may have been moved.
				</p>
			</div>
		</div>
	);
};

export default NotFound;

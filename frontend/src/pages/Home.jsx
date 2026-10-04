import { Link } from 'react-router-dom';

/*
 * Default: Small screen (mobile)
 * md: Medium screen (tablet)
 * lg: Large screen (desktop)
 */

function Home() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 p-4 md:p-8 lg:p-12">
			<h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-800 ">Welcome</h1>
			<p className="text-sm md:text-base lg:text-lg text-gray-500 ">
				Manage your events
			</p>
			<Link
				to="/profile"
				className="text-lg md:text-xl lg:text-2xl text-white px-6 py-3 bg-violet-600 rounded-xl hover:bg-violet-900"
			>
				Go to Profile
			</Link>
		</div>
	);
}

export default Home;

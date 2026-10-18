const formatDate = (date: string): string => {
	return new Date(date).toLocaleString(undefined, {
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
	});
};

const formatDateShort = (date: string): string => {
	return new Date(date).toLocaleString(undefined, {
		year: "numeric",
		month: "numeric",
		day: "numeric",
	});
};

export { formatDate, formatDateShort };

const formatPrice = (price: string | number): string => {
	const numericPrice = Number(price);

	if (numericPrice === 0) return "Free";

	return `${numericPrice.toLocaleString(undefined, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})} MAD`;
};

export default formatPrice;

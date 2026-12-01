// app/utils/format.ts
function formatMoney(value) {
	const amount = typeof value === "string" ? Number(value) : value;
	if (!Number.isFinite(amount)) return "—";
	return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(amount)} Ar`;
}
function formatDate(value, options = { dateStyle: "medium" }) {
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("fr-FR", options).format(date);
}

export { formatDate as a, formatMoney as f };
//# sourceMappingURL=format-Cl37YJzi.mjs.map

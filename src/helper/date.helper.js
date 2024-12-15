export function getRemainingDays(date1){
	const deadlineDate = new Date(date1);
	// Get the current date
	const currentDate = new Date();

// Calculate the difference in time (milliseconds)
	const differenceInTime = deadlineDate - currentDate;
	return Math.floor(differenceInTime / (1000 * 60 * 60 * 24));
}
export function convertToIndonesianDate(dateString) {
	// Parse the input date
	const date = new Date(dateString);

	// Array of month names in Indonesian
	const months = [
		"Januari", "Februari", "Maret", "April", "Mei", "Juni",
		"Juli", "Agustus", "September", "Oktober", "November", "Desember"
	];

	// Extract day, month, and year
	const day = date.getDate();
	const month = months[date.getMonth()];
	const year = date.getFullYear();

	// Format the date
	return `${day} ${month} ${year}`;
}

export function formatDateDDMMYYYY(dateString) {
	const date = new Date(dateString);

	// Get day, month, and year
	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0'); // +1 because months are 0-indexed
	const year = date.getFullYear();

	// Return formatted date
	return `${day}/${month}/${year}`;
}


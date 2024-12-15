import Swal from 'sweetalert2';

class AlertService {
	async makeSuccessAlert(message) {
		await Swal.fire({
			icon: "success",
			title: "Success",
			text: `${message}`,
			showConfirmButton: false,
			timer: 1500
		});
	};
	async makeErrorAlert(title, error) {
		await Swal.fire({
			icon: "error",
			title: title,
			text: `${error.message ?? error}`
		});
	};
	async makeConfirmationAlert(title, confirmButtonText) {
		await Swal.fire({
			title: title,
			showCancelButton: true,
			confirmButtonText: confirmButtonText,
		}).then(async (result) => {
			return result.isConfirmed
		});
	}
	async makeConfirmationDeleteAlert(title, confirmButtonText) {
		const result = await Swal.fire({
			title: title,
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: confirmButtonText,
			cancelButtonText: "Batal",
			reverseButtons: true,
		});
		return result.isConfirmed; // Mengembalikan true jika dikonfirmasi
	}
}
export const alertService = new AlertService();

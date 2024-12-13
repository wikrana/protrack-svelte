import Swal from 'sweetalert2';

class AlertService {
	async makeSuccessAlert(message) {
		await Swal.fire({
			icon: "success",
			title: "Success",
			text: `${message}`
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
}
export const alertService = new AlertService();

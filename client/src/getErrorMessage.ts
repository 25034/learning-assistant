import axios from "axios";

export function getErrorMessage(error) {
	if (axios.isAxiosError(error)) {
		return error.response.data.error ?? "Error";
	}
	return "Error"
}

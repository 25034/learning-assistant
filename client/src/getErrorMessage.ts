import axios from "axios";

export type FieldErrors = Record<string, string[] | undefined>;

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error ?? "Something went wrong";
  }
  return "Something went wrong";
}

export function getFieldErrors(error: unknown): FieldErrors {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.details ?? {};
  }
  return {};
}

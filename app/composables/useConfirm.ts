import Swal from "sweetalert2";

export interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  icon?: "warning" | "error" | "info" | "question" | "success";
}

export function useConfirm() {
  async function confirm(options: ConfirmOptions): Promise<boolean> {
    const result = await Swal.fire({
      title: options.title,
      text: options.text,
      icon: options.icon ?? "warning",
      showCancelButton: true,
      confirmButtonText: options.confirmText ?? "Yes",
      cancelButtonText: options.cancelText ?? "Cancel",
      confirmButtonColor: "#ff4500",
      reverseButtons: true,
    });

    return result.isConfirmed;
  }

  return { confirm };
}

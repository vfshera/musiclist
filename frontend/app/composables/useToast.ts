import Swal from "sweetalert2";
import type { SweetAlertOptions, SweetAlertResult } from "sweetalert2";

const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (element) => {
    element.addEventListener("mouseenter", Swal.stopTimer);
    element.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

export function useToast() {
  function fire(options: SweetAlertOptions): Promise<SweetAlertResult> {
    return toast.fire(options);
  }

  function success(title: string): Promise<SweetAlertResult> {
    return toast.fire({ icon: "success", title });
  }

  function error(title: string): Promise<SweetAlertResult> {
    return toast.fire({ icon: "error", title });
  }

  function info(title: string): Promise<SweetAlertResult> {
    return toast.fire({ icon: "info", title });
  }

  function warning(title: string): Promise<SweetAlertResult> {
    return toast.fire({ icon: "warning", title });
  }

  return { fire, success, error, info, warning };
}

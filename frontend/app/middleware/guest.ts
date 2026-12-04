export default defineNuxtRouteMiddleware(() => {
  const { loggedIn, user } = useUserSession();

  if (loggedIn.value && user.value?.access === "0") {
    return navigateTo("/admin");
  }
});

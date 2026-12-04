export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession();

  if (!loggedIn.value || user.value?.access !== "0") {
    return navigateTo({
      path: "/login",
      query: { redirect: to.fullPath },
    });
  }
});

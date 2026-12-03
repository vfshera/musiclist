<script setup lang="ts">
const player = usePlayerStore()
const year = new Date().getFullYear()
</script>

<template>
  <div class="footer-base">
    <div class="container">
      <footer>
        <div class="info">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 472.87 474.5" aria-hidden="true">
            <title>GREGSITELOGO</title>
            <g id="Layer_2" data-name="Layer 2">
              <g id="Layer_1-2" data-name="Layer 1">
                <path d="M144,52.84H0V.35H206.61V474.5H144Z" />
                <path d="M265.73,0H472.87V52.7H329.05V474.36H265.73Z" />
                <path d="M140.8,88.94c0,15.35.28,30.37-.24,45.36-.1,2.95-2.86,6.17-5.1,8.62C88.28,194.76,87.77,279.65,133.94,332c3.89,4.41,6.24,11.39,6.68,17.37,1,13.38.31,26.88.31,40.7-56.1-14.39-100.7-81.16-101-149.15C39.57,173.48,86,102.64,140.8,88.94Z" />
                <path d="M331.12,87.25c61.15,21.82,100.71,81,100.79,148.7C432,309,393.48,369.26,331.16,391.76c0-15.81-.27-31.12.23-46.41.1-2.92,2.79-6.14,5-8.56,48.84-53.25,49.19-137.84,1.14-191.67-3.64-4.07-5.78-10.67-6.14-16.25C330.53,115.37,331.12,101.77,331.12,87.25Z" />
                <path d="M261.43,408.15h-50.9V373h50.9Z" />
                <path d="M210.34,68.46h51v34.81h-51Z" />
              </g>
            </g>
          </svg>
          <p class="tottbrand">Tony On The Track</p>
          <p>All Right Reserved &copy; {{ year }}</p>
        </div>

        <NuxtLink to="/terms-and-conditions" class="tnc">
          Terms &amp; Conditions
        </NuxtLink>

        <div class="social">
          <p>FOLLOW ME</p>
          <div id="social-links">
            <a
              href="https://www.facebook.com/antonym.gregory"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg id="fb-icon" height="24px" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="m75 512h167v-182h-60v-60h60v-75c0-41.355469 33.644531-75 75-75h75v60h-60c-16.542969 0-30 13.457031-30 30v60h87.292969l-10 60h-77.292969v182h135c41.355469 0 75-33.644531 75-75v-362c0-41.355469-33.644531-75-75-75h-362c-41.355469 0-75 33.644531-75 75v362c0 41.355469 33.644531 75 75 75zm-45-437c0-24.8125 20.1875-45 45-45h362c24.8125 0 45 20.1875 45 45v362c0 24.8125-20.1875 45-45 45h-105v-122h72.707031l20-120h-92.707031v-30h90v-120h-105c-57.898438 0-105 47.101562-105 105v45h-60v120h60v122h-137c-24.8125 0-45-20.1875-45-45zm0 0" />
              </svg>
            </a>

            <a
              href="https://www.youtube.com/channel/UCFbN4OQu7j7ZIrytkB9eaYQ/videos"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <svg id="yt-icon" height="35px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.582,6.186c-0.23-0.86-0.908-1.538-1.768-1.768C18.254,4,12,4,12,4S5.746,4,4.186,4.418 c-0.86,0.23-1.538,0.908-1.768,1.768C2,7.746,2,12,2,12s0,4.254,0.418,5.814c0.23,0.86,0.908,1.538,1.768,1.768 C5.746,20,12,20,12,20s6.254,0,7.814-0.418c0.861-0.23,1.538-0.908,1.768-1.768C22,16.254,22,12,22,12S22,7.746,21.582,6.186z M10,15.464V8.536L16,12L10,15.464z" />
              </svg>
            </a>

            <a
              href="https://www.instagram.com/tonyonthetrack/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg id="ig-icon" height="24px" viewBox="0 0 512.00096 512.00096" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="m373.40625 0h-234.8125c-76.421875 0-138.59375 62.171875-138.59375 138.59375v234.816406c0 76.417969 62.171875 138.589844 138.59375 138.589844h234.816406c76.417969 0 138.589844-62.171875 138.589844-138.589844v-234.816406c0-76.421875-62.171875-138.59375-138.59375-138.59375zm108.578125 373.410156c0 59.867188-48.707031 108.574219-108.578125 108.574219h-234.8125c-59.871094 0-108.578125-48.707031-108.578125-108.574219v-234.816406c0-59.871094 48.707031-108.578125 108.578125-108.578125h234.816406c59.867188 0 108.574219 48.707031 108.574219 108.578125zm0 0" />
                <path d="m256 116.003906c-77.195312 0-139.996094 62.800782-139.996094 139.996094s62.800782 139.996094 139.996094 139.996094 139.996094-62.800782 139.996094-139.996094-62.800782-139.996094-139.996094-139.996094zm0 249.976563c-60.640625 0-109.980469-49.335938-109.980469-109.980469 0-60.640625 49.339844-109.980469 109.980469-109.980469 60.644531 0 109.980469 49.339844 109.980469 109.980469 0 60.644531-49.335938 109.980469-109.980469 109.980469zm0 0" />
                <path d="m399.34375 66.285156c-22.8125 0-41.367188 18.558594-41.367188 41.367188 0 22.8125 18.554688 41.371094 41.367188 41.371094s41.371094-18.558594 41.371094-41.371094-18.558594-41.367188-41.371094-41.367188zm0 52.71875c-6.257812 0-11.351562-5.09375-11.351562-11.351562 0-6.261719 5.09375-11.351563 11.351562-11.351563 6.261719 0 11.355469 5.089844 11.355469 11.351563 0 6.257812-5.09375 11.351562-11.355469 11.351562zm0 0" />
              </svg>
            </a>
          </div>
          <a href="mailto:info@tonyonthetrack.com">info@tonyonthetrack.com</a>
        </div>
      </footer>
    </div>

    <section :class="{ 'with-player': player.isVisible }">
      <span class="dev-name">
        <a style="text-decoration: none" href="mailto:fshera96@gmail.com">
          Developed by Franklin Shera
        </a>
      </span>
    </section>
  </div>
</template>

<style scoped>
.tnc {
  font-weight: bold;
}

.info {
  font-size: 18px;
  font-weight: bold;
  color: black;
}

.info p {
  color: black;
}

.info svg {
  display: none;
}

section {
  margin-top: 20px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #111;
  color: rgba(255, 255, 255, 0.4);
}

.with-player {
  margin-bottom: 60px !important;
  background-color: #111;
}

section:hover {
  color: white;
}

footer {
  margin-top: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

footer .social {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: 10ms ease-in-out;
}

footer .social a {
  color: #111111;
  text-decoration: none;
}

footer .social svg:hover {
  transition: 10ms ease-in-out;
  transform: scale(1.08);
}

#fb-icon {
  margin: 0 5px;
}

#yt-icon {
  margin: 0 5px;
}

#ig-icon {
  margin: 0 5px;
}

#fb-icon:hover {
  fill: #1877f2;
}

#yt-icon:hover {
  fill: #ff0000;
}

#ig-icon:hover {
  fill: #c32aa3;
}

@media (max-width: 760px) {
  footer {
    flex-direction: column;
    gap: 1.5rem;
    text-align: center;
  }
}
</style>

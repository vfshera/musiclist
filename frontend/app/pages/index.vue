<script setup lang="ts">
import type { Beat, Blog, Drumkit } from '#shared/types'

definePageMeta({
  name: 'index',
  layout: 'default',
})

useSeo('Home')

const cart = useCartStore()
const player = usePlayerStore()
const catalog = useCatalogStore()
const toast = useToast()

const { data, pending } = await useAsyncData('home-data', async () => {
  const [beats, drumkits, blogs, gallery] = await Promise.all([
    getFrontBeats(1),
    getFrontDrumkits(1),
    getBlogs(1),
    getGallery(1),
  ])

  return {
    beats: beats.data,
    drumkits: drumkits.data,
    blogs: blogs.data,
    gallery: gallery.data,
  }
})

const beats = computed(() => data.value?.beats ?? [])
const drumkits = computed(() => data.value?.drumkits ?? [])
const blogs = computed(() => data.value?.blogs ?? [])
const gallery = computed(() => data.value?.gallery ?? [])

const promo = computed<Blog | null>(() => blogs.value[0] ?? null)
const basicPrice = computed(() => catalog.basicPrice?.amount ?? null)

const promoExcerpt = computed(() => {
  if (!promo.value) return ''
  const text = promo.value.content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > 290 ? `${text.slice(0, 290)}.......` : text
})

const newsletterMail = ref('')
const newsletterOpen = ref(false)
const contact = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
})
const contactPending = ref(false)

const currAge = computed(() => {
  const today = Date.now()
  const dob = Date.parse('October 24, 1999')
  const years = 1000 * 60 * 60 * 24 * 365
  return Math.round((today - dob) / years)
})

onMounted(() => {
  void catalog.load()
})

function playTrack(track: Beat) {
  player.play({ title: track.title, cover: track.cover, sample: track.sample })
}

function addBeat(track: Beat) {
  if (!cart.addBeat(track)) {
    toast.error('Beat Already In Cart')
    return
  }
  toast.success('Beat Added To Cart!')
}

function viewBlog(blog: Blog) {
  const title = blog.title.toLowerCase().replace(/ /g, '-')
  navigateTo(`/blogpost/${blog.id}/${title}`)
}

function viewDrumkit(kit: Drumkit) {
  const title = kit.title.toLowerCase().replace(/ /g, '-')
  navigateTo(`/drumkit/show/${kit.id}/${title}`)
}

async function subscribe() {
  if (!newsletterMail.value) {
    toast.error('Enter A Valid Email')
    return
  }

  try {
    const message = await subscribeNewsletter(newsletterMail.value)
    toast.success(message)
    newsletterMail.value = ''
    newsletterOpen.value = false
  }
  catch {
    toast.error('Please Try Subscribing Again!')
  }
}

async function sendMsg() {
  if (
    !contact.name
    || !contact.email
    || !contact.subject
    || !contact.message
  ) {
    toast.error('Check Your Fields')
    return
  }

  contactPending.value = true

  try {
    const message = await sendContact({ ...contact })
    toast.success(message)
    contact.name = ''
    contact.email = ''
    contact.subject = ''
    contact.message = ''
  }
  catch {
    toast.error('Please Try Sending Again!')
  }
  finally {
    contactPending.value = false
  }
}
</script>

<template>
  <div id="home">
    <div v-if="pending" class="home-loading">
      <div class="lds-dual-ring" />
    </div>

    <div
      id="hero"
      :style="{
        background: promo
          ? `linear-gradient(rgba(17, 17, 17, 0.55), rgba(17, 17, 17, 0.55)), url(${promo.image})`
          : undefined,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backdropFilter: 'blur(28px)',
      }"
    >
      <span class="whatsnew">Whats New?</span>

      <div v-if="promo" class="promo">
        <div class="promo-img">
          <img
            class="promo-cover"
            height="350"
            :src="promo.image"
            :alt="promo.title.toLowerCase().replace(' ', '-')"
          >
        </div>
        <div class="promo-about">
          <div class="promo-title">{{ promo.title }}</div>
          <div class="promo-category">
            <span>{{ promo.category }}</span>
          </div>
          <div class="promo-content">{{ promoExcerpt }}</div>
          <div class="promo-cta">
            <div class="read-promo">
              <button class="btn-read" @click.prevent="viewBlog(promo)">READ</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="beats" class="my-5">
      <h2 class="text-center">BEATS</h2>

      <div v-for="track in beats" :key="`m-${track.id}`" class="mobile-track d-none">
        <div class="m-cover-container" @click="playTrack(track)">
          <img
            class="m-cover"
            :src="track.cover"
            :alt="`${track.title.slice(0, 10)} Beat Cover`"
          >
        </div>
        <div class="m-title-container" @click="playTrack(track)">
          <span class="m-title">{{ track.title }}</span>
        </div>
        <div class="text-center">
          <p v-if="!track.isPaid" class="m-free-price">
            <span class="m-price-amount">FREE</span>
          </p>
          <p v-if="track.isPaid" class="m-price" @click="addBeat(track)">
            <i class="ti-shopping-cart" aria-hidden="true" />
            <span class="m-price-amount">{{ basicPrice ? `$${basicPrice}` : 'ADD' }}</span>
          </p>
        </div>
      </div>

      <div id="beatList" class="blist container my-4">
        <div id="labels" class="row">
          <div id="cover" class="col-md-1">COVER</div>
          <div id="title" class="col-md-4">TITLE</div>
          <div id="bpm" class="col-md-2">BPM &amp; KEY</div>
          <div id="actions" class="col-md-3">TAGS</div>
          <div id="price" class="col-md-2 text-center">LICENSE</div>
        </div>

        <div v-for="track in beats" :key="track.id" class="track row">
          <div class="col-md-1">
            <img
              class="cover"
              :src="track.cover"
              :alt="`${track.title.slice(0, 10)} Beat Cover`"
              @click="playTrack(track)"
            >
          </div>
          <div class="col-md-4 title-container">
            <span class="title font-weight-bold" @click="playTrack(track)">
              {{ track.title }}
            </span>
          </div>
          <div class="col-md-2">
            <span class="bpm font-italic">{{ track.bpmkey }}</span>
          </div>
          <div class="col-md-3 track-tags">
            <span v-for="tag in track.tags.split(',')" :key="tag">#{{ tag }}</span>
          </div>
          <div class="col-md-2 text-center">
            <p v-if="!track.isPaid" class="free-price">
              <span class="price-amount">FREE</span>
            </p>
            <button
              v-if="track.isPaid"
              type="button"
              class="price"
              :aria-label="`Add ${track.title} to cart`"
              @click="addBeat(track)"
            >
              <i class="ti-shopping-cart" aria-hidden="true" />
              <span class="price-amount">{{ basicPrice ? `$${basicPrice}` : 'ADD' }}</span>
            </button>
          </div>
        </div>
      </div>

      <div id="more-beats" class="mt-md-4 mt-sm-2 mt-xs-2 d-flex justify-content-center container">
        <NuxtLink to="/tracks" class="btn btn-primary">BROWSE BEATS</NuxtLink>
      </div>
    </div>

    <div id="drumkits" class="my-5">
      <h2 class="text-center">DRUMKITS</h2>
      <div
        class="kits my-4"
        :class="{
          'd-flex justify-content-between': drumkits.length > 2,
          'd-flex justify-content-center': drumkits.length === 1,
        }"
      >
        <a
          v-for="kit in drumkits"
          :key="kit.id"
          href="#"
          class="mobile-kit"
          :class="{ 'm-2': drumkits.length === 2 }"
          @click.prevent="viewDrumkit(kit)"
        >
          <figure
            class="col-xs-12"
            :style="{ backgroundImage: `url(${kit.image})` }"
          >
            <div :class="kit.isFree ? 'free' : 'date'">
              <span class="card-date-day">{{ kit.dprice }}</span>
            </div>
            <figcaption>
              <h4><span>{{ kit.title }}</span></h4>
              <p>{{ kit.type }}</p>
            </figcaption>
          </figure>
        </a>
      </div>
      <div id="more-kits" class="d-flex justify-content-center container">
        <NuxtLink to="/soundkits" class="btn btn-primary">ALL SOUND KITS</NuxtLink>
      </div>
    </div>

    <div id="front-blogs" class="my-5">
      <h2 class="text-center">BLOG</h2>

      <section class="cards my-4">
        <BlogCard
          v-for="blog in blogs"
          :key="blog.id"
          :blog="blog"
          @view="viewBlog"
        />
      </section>

      <NuxtLink to="/blog-posts" class="btn btn-primary mt-md-4 mt-sm-3 mt-xs-3">
        MORE STORIES
      </NuxtLink>
    </div>

    <div id="gallery" class="my-5">
      <h2 class="text-center">GALLERY</h2>
      <div class="galleryHolder">
        <div v-for="image in gallery" :key="image.id" class="box">
          <img loading="lazy" :src="image.img_url" :alt="image.name.toLowerCase()">
        </div>
      </div>
    </div>

    <div id="bio" class="my-5 pt-2">
      <h2 class="text-center mt-2">BIO</h2>
      <div class="bio-info">
        <div class="bio-img">
          <img
            loading="lazy"
            class="circle-img"
            src="/storage/site-img/greg.svg"
            alt="Tony Gregory"
          >
        </div>
        <div class="bio-text">
          <p>
            Hailing from Nairobi, {{ currAge }} year old recording artist and producer is quickly becoming one of Kenya's favorite underground musician. He is a master of his craft with the sound design and production capabilities to match the long time professionals, but, its his bold commitment to integrity that sets his work apart. Hip hop fans across the country have already tuned in to hear his unique combination of melodic rap and raw lyricism. Now, with a versatile catalogue of music and an ever growing number of streams online, Tony is ready to bring his talents to the world stage.
          </p>
        </div>
      </div>
    </div>

    <div id="sign-up" class="my-5">
      <h4 class="text-center">SIGN UP FOR OUR NEWSLETTER</h4>
      <input id="checkbox" v-model="newsletterOpen" class="c-checkbox" type="checkbox">
      <div class="c-formContainer">
        <form class="c-form" @submit.prevent="subscribe">
          <input
            v-model="newsletterMail"
            class="c-form__input"
            placeholder="E-mail"
            type="email"
            pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{1,63}$"
            required
          >
          <label class="c-form__buttonLabel" for="checkbox">
            <button class="c-form__button" type="submit">Send</button>
          </label>
          <label class="c-form__toggle" for="checkbox" data-title="Notify me" />
        </form>
      </div>
    </div>

    <div id="contact" class="col-sm-11 col-xs-11 container my-5">
      <h2 class="text-center">CONTACT</h2>
      <form class="col-sm-11 col-xs-11 col-md-12" @submit.prevent="sendMsg">
        <div class="form-group row">
          <div class="col-sm-11 col-xs-11 form__group field col-md-12">
            <input
              id="name"
              v-model="contact.name"
              type="text"
              pattern="[aA-zZ]{2,}"
              title="The name MUST Contain Letters Only!"
              class="form__field"
              placeholder="Put Only Your First Name"
              name="name"
              required
            >
            <label for="name" class="form__label">First Name</label>
          </div>
        </div>
        <div class="form-group row">
          <div class="col-sm-11 col-xs-11 form__group field col-md-12">
            <input
              id="email"
              v-model="contact.email"
              type="email"
              pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
              title="The email must be Valid like abc@xyz.com"
              class="form__field"
              placeholder="Email"
              name="email"
              required
            >
            <label for="email" class="form__label">Email</label>
          </div>
        </div>
        <div class="form-group row">
          <div class="col-sm-11 col-xs-11 form__group field col-md-12">
            <input
              id="subject"
              v-model="contact.subject"
              type="text"
              class="form__field"
              placeholder="subject"
              name="subject"
              required
            >
            <label for="subject" class="form__label">Subject</label>
          </div>
        </div>
        <div class="form-group row">
          <div class="col-sm-11 col-xs-11 form__group field col-md-12">
            <textarea
              id="message"
              v-model="contact.message"
              class="form__field"
              placeholder="message"
              name="message"
              required
            />
            <label for="message" class="form__label">Message</label>
          </div>
        </div>
        <button class="pure-material-button-contained" type="submit" :disabled="contactPending">
          {{ contactPending ? 'SENDING...' : 'SEND' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.home-loading {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.whatsnew {
  color: white;
  display: flex;
  align-content: center;
  margin-top: 15px;
  font-weight: lighter;
  font-style: italic;
  font-size: 1.5rem;
}

.promo {
  display: flex;
  height: 100%;
  justify-content: space-between;
  align-items: center;
  padding: 40px 200px;
}

.promo-img {
  height: 100%;
  width: 50%;
}

.promo-img img {
  width: 100%;
  background-size: cover;
  background-position: center;
  border-radius: 15px;
}

.promo-about {
  height: 100%;
  width: 50%;
  display: flex;
  flex-direction: column;
  padding: 5px 30px;
}

.promo-title {
  color: white;
  font-size: 2.6rem;
  line-height: 1;
}

.promo-content {
  margin-top: 30px;
  color: white;
  font-size: 0.8rem;
}

.promo-category span {
  color: white;
  font-size: 0.7rem;
  padding: 5px 15px;
  margin: 40px 0 0;
  background: #908887aa;
  min-width: 40%;
}

.promo-cta {
  margin-top: 25px;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
}

.read-promo {
  width: 100%;
}

.read-promo button {
  padding: 10px 25px;
  font-weight: bolder;
}

.read-promo .btn-read {
  background: white;
  color: #111111;
  width: 40%;
  margin-left: auto;
}

#beats h2,
#bio h2,
#drumkits h2,
#front-blogs h2,
#gallery h2 {
  font-family: 'Poppins', 'Helvetica', sans-serif;
  font-weight: 500 !important;
}

#bio {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bio-info {
  display: flex;
  justify-content: space-between;
  width: 80%;
  padding: 2%;
}

.circle-img {
  border-radius: 1000px;
  border: rgba(189, 195, 199, 0.2) 10px solid;
  box-shadow: 0 10px 30px 0 #11111144;
  height: 300px;
  width: 300px;
  object-fit: cover;
}

.bio-img {
  max-width: 35%;
}

.bio-text {
  display: flex;
  align-items: center;
  max-width: 65%;
  text-align: justify;
  text-justify: inter-word;
}

.bio-text p {
  font-size: 17px;
  font-weight: 500;
  color: #111111;
  text-shadow: 1px 1px ghostwhite;
}

.cards {
  width: 100%;
  display: flex;
  justify-content: center;
  max-width: 1200px;
  flex-wrap: wrap;
}

#contact form {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.price {
  background-color: orangered;
  height: 40px;
  width: 100px;
  border: 0;
  border-radius: 10px;
  margin: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: 300;
}

.m-title {
  font-size: 0.8rem;
}

.title-container {
  cursor: pointer;
}

.m-title-container {
  padding: 0 5px;
}

.m-price {
  background-color: orangered;
  height: 40px;
  width: 70px;
  border-radius: 10px;
  margin: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: 300;
  font-size: 14px !important;
}

.free-price {
  background-color: #f4f3f177;
  height: 40px;
  width: 100px;
  border-radius: 10px;
  margin: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  color: black;
  font-weight: 500;
}

.m-free-price {
  background-color: #f4f3f177;
  height: 20px;
  width: 50px;
  border-radius: 10px;
  margin: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  color: black;
  font-weight: 500;
}

.mobile-track {
  margin-top: 5px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid rgba(0, 0, 0, 0.1);
  height: 60px;
  width: 94%;
}

.price-amount {
  font-size: 20px;
}

#labels {
  margin-bottom: 12px;
}

.track {
  margin-top: 5px;
  display: flex;
  align-items: center;
  border-bottom: 2px solid rgba(0, 0, 0, 0.1);
  height: 60px;
}

.cover {
  height: 50px;
  width: 50px;
  cursor: pointer;
  object-fit: cover;
}

.m-cover {
  height: 50px;
  width: 50px;
  object-fit: cover;
}

#hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 60px;
  object-fit: contain;
  background-size: cover;
  background-position: center center;
  height: 500px;
  box-sizing: border-box;
}

#drumkits {
  margin-top: 100px !important;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  align-items: center;
}

.kits {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}

#front-blogs {
  margin-top: 100px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
}

#gallery {
  margin-top: 100px !important;
}

#sign-up {
  height: 200px;
  background-color: #152238;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

#sign-up div {
  display: flex;
  justify-content: space-between;
}

#contact {
  margin-top: 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.galleryHolder {
  display: flex;
  width: 100%;
  padding: 2% 1%;
  box-sizing: border-box;
  height: 60vh;
}

.box {
  flex: 1;
  overflow: hidden;
  transition: 0.5s;
  margin: 0 2%;
  box-shadow: 0 20px 30px rgba(0, 0, 0, 0.1);
  line-height: 0;
}

.box > img {
  width: 200%;
  height: 100%;
  object-fit: cover;
  transition: 0.5s;
}

.box:hover {
  flex: 1 1 35%;
}

.box:hover > img {
  width: 100%;
  height: 100%;
}

.pure-material-button-contained {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  border: none;
  border-radius: 4px;
  padding: 0 16px;
  min-width: 84px;
  height: 40px;
  vertical-align: middle;
  text-align: center;
  text-overflow: ellipsis;
  text-transform: uppercase;
  color: rgb(255, 255, 255);
  background-color: orangered;
  box-shadow: 0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14),
    0 1px 5px 0 rgba(0, 0, 0, 0.12);
  font-size: 18px;
  font-weight: 700;
  line-height: 36px;
  overflow: hidden;
  outline: none;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.pure-material-button-contained::before {
  content: '';
  position: absolute;
  inset: 0;
  background-color: rgb(255, 255, 255);
  opacity: 0;
  transition: opacity 0.2s;
}

.pure-material-button-contained:hover::before {
  opacity: 0.08;
}

.pure-material-button-contained:focus::before {
  opacity: 0.24;
}

.pure-material-button-contained:disabled {
  color: rgba(0, 0, 0, 0.38);
  background-color: rgba(0, 0, 0, 0.12);
  box-shadow: none;
  cursor: initial;
}

.c-formContainer {
  margin-top: 10px;
}

.c-checkbox {
  display: none;
}

.c-checkbox:checked + .c-formContainer .c-form {
  width: 37.5em;
}

.c-checkbox:checked + .c-formContainer .c-form__toggle {
  visibility: hidden;
  opacity: 0;
  transform: scale(0.7);
}

.c-checkbox:checked + .c-formContainer .c-form__input,
.c-checkbox:checked + .c-formContainer .c-form__buttonLabel {
  transition: 0.2s 0.1s;
  visibility: visible;
  opacity: 1;
  transform: scale(1);
}

.c-formContainer,
.c-form,
.c-form__toggle {
  width: 20em;
  height: 4.25em;
}

.c-formContainer {
  position: relative;
  font-weight: 700;
}

.c-form,
.c-form__toggle {
  position: absolute;
  border-radius: 6.25em;
  background-color: #ffffff;
  transition: 0.2s;
}

.c-form {
  left: 50%;
  transform: translateX(-50%);
  padding: 0.625em;
  box-sizing: border-box;
  box-shadow: 0 0.125em 0.3125em rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
}

.c-form__toggle {
  color: orangered;
  top: 0;
  cursor: pointer;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.c-form__toggle::before {
  font-size: 1.75em;
  content: attr(data-title);
}

.c-form__input,
.c-form__button {
  font: inherit;
  border: 0;
  outline: 0;
  border-radius: 5em;
  box-sizing: border-box;
}

.c-form__input,
.c-form__buttonLabel {
  font-size: 1.75em;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.7);
  transition: 0s;
}

.c-form__input {
  color: #ff7b73;
  height: 100%;
  width: 100%;
  padding: 0 0.714em;
}

.c-form__input::placeholder {
  color: currentColor;
}

.c-form__buttonLabel {
  color: #ffaea9;
  height: 100%;
  width: auto;
}

.c-form__button {
  color: white;
  padding: 0;
  height: 100%;
  width: 5em;
  background-color: orangered;
}

@media (max-width: 1024px) {
  .promo {
    padding: 30px 60px;
  }
}

@media (max-width: 760px) {
  #hero {
    height: auto;
    min-height: 500px;
    padding: 20px 0;
  }

  .promo {
    flex-direction: column;
    padding: 20px;
    height: auto;
  }

  .promo-img,
  .promo-about {
    width: 100%;
  }

  .promo-title {
    font-size: 2rem;
  }

  .bio-info {
    flex-direction: column;
    align-items: center;
    width: 94%;
    gap: 1.5rem;
  }

  .bio-img {
    max-width: 100%;
  }

  .bio-text {
    max-width: 100%;
  }

  .circle-img {
    height: 220px;
    width: 220px;
  }

  .galleryHolder {
    height: 40vh;
  }

  .c-formContainer,
  .c-form,
  .c-form__toggle {
    width: min(20em, 90vw);
  }

  .c-checkbox:checked + .c-formContainer .c-form {
    width: min(37.5em, 92vw);
  }
}

@media (max-width: 523px) {
  #hero {
    height: auto;
    min-height: 560px;
  }

  .promo-title {
    font-size: 1.6rem;
  }

  .track-tags {
    display: none;
  }

  .price,
  .free-price {
    width: 84px;
  }

  .price-amount {
    font-size: 16px;
  }

  .galleryHolder {
    height: 30vh;
  }

  .c-form__input,
  .c-form__buttonLabel {
    font-size: 1.2em;
  }
}
</style>

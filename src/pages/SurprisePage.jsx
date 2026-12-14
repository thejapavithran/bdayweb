import { useEffect } from "react";
import pageStyles from "../styles/surprise.css?raw";
import { runPageScripts } from "../runPageScripts.js";
import Sticker from "../components/Sticker.jsx";
import HeroAnimation from "../components/HeroAnimation.jsx";

const pageScripts = ["try {\n      if (sessionStorage.getItem(\"birthdayUnlocked\") !== \"true\") {\n        window.location.replace(\"index.html\");\n      }\n    } catch (error) {\n      // Some browsers disable storage for pages opened directly from a local file.\n    }\n    if (\"IntersectionObserver\" in window && !window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches) {\n      document.documentElement.classList.add(\"motion-ready\");\n    }", "if (document.documentElement.classList.contains(\"motion-ready\")) {\n      const revealObserver = new IntersectionObserver(entries => {\n        entries.forEach(entry => {\n          if (entry.isIntersecting) {\n            entry.target.classList.add(\"is-visible\");\n            revealObserver.unobserve(entry.target);\n          }\n        });\n      }, { threshold: .12, rootMargin: \"0px 0px -3% 0px\" });\n      document.querySelectorAll(\"[data-reveal]\").forEach(element => revealObserver.observe(element));\n    }\n\n    document.querySelectorAll(\".future-card\").forEach(card => {\n      card.addEventListener(\"click\", () => {\n        const message = card.querySelector(\".future-card-message\");\n        const label = card.querySelector(\".future-card-label\");\n        const isOpen = card.getAttribute(\"aria-expanded\") === \"true\";\n        card.setAttribute(\"aria-expanded\", String(!isOpen));\n        card.classList.toggle(\"is-open\", !isOpen);\n        message.hidden = isOpen;\n        const planLabel = label.textContent.replace(/ · tap to open$/, \"\");\n        label.textContent = isOpen ? `${planLabel} · tap to open` : planLabel;\n      });\n    });\n\n    const reducedMotion = window.matchMedia(\"(prefers-reduced-motion: reduce)\");\n    const celebrationLayer = document.getElementById(\"celebrationLayer\");\n    let confettiTimer;\n\n    function celebrate() {\n      if (reducedMotion.matches) return;\n      clearTimeout(confettiTimer);\n      celebrationLayer.replaceChildren();\n      const colors = [\"#9fc4da\", \"#e8dfca\", \"#bdd7e5\", \"#e7dcc4\", \"#dcecf5\"];\n      const pieces = document.createDocumentFragment();\n      for (let index = 0; index < 65; index++) {\n        const piece = document.createElement(\"span\");\n        piece.className = \"celebration-piece\";\n        piece.style.setProperty(\"--x\", `${Math.random() * 100}%`);\n        piece.style.setProperty(\"--w\", `${6 + Math.random() * 7}px`);\n        piece.style.setProperty(\"--h\", `${9 + Math.random() * 12}px`);\n        piece.style.setProperty(\"--drift\", `${(Math.random() - .5) * 220}px`);\n        piece.style.setProperty(\"--spin\", `${(Math.random() - .5) * 1100}deg`);\n        piece.style.setProperty(\"--delay\", `${Math.random() * .7}s`);\n        piece.style.setProperty(\"--duration\", `${2.7 + Math.random() * 1.3}s`);\n        piece.style.setProperty(\"--color\", colors[index % colors.length]);\n        pieces.append(piece);\n      }\n      celebrationLayer.append(pieces);\n      confettiTimer = setTimeout(() => celebrationLayer.replaceChildren(), 4900);\n    }\n\n    const reasons = [\n      { id: \"heart\", photo: \"memory-boy-wink.png\", label: \"your cheeky wink\", note: \"Your heart is my favorite place to feel at home.\" },\n      { id: \"flower\", photo: \"memory-boy-surprised.png\", label: \"your adorable surprise face\", note: \"You make even ordinary days bloom into something beautiful.\" },\n      { id: \"sparkle\", photo: \"memory-boy-smile.png\", label: \"your happy smile\", note: \"Your smile has a way of making everything feel lighter.\" },\n      { id: \"moon\", photo: \"memory-girl-smile.png\", label: \"your sweet smile\", note: \"Even on quiet nights, knowing you're there means the world to me.\" },\n      { id: \"sun\", photo: \"memory-girl-wink.png\", label: \"your playful wink\", note: \"You bring warmth into my life in a way only you can.\" },\n      { id: \"gift\", photo: \"memory-girl-surprised.png\", label: \"your lovely surprise face\", note: \"The best part of this birthday gift is getting to remind you how loved you are.\" }\n    ];\n    const memoryBoard = document.getElementById(\"memoryBoard\");\n    const matchMessage = document.getElementById(\"matchMessage\");\n    const matchCount = document.getElementById(\"matchCount\");\n    let openCards = [];\n    let matchedPairs = 0;\n    let gameLocked = false;\n    let mismatchTimer;\n\n    function shuffle(items) {\n      const result = [...items];\n      for (let index = result.length - 1; index > 0; index--) {\n        const swap = Math.floor(Math.random() * (index + 1));\n        [result[index], result[swap]] = [result[swap], result[index]];\n      }\n      return result;\n    }\n\n    function resetGame() {\n      clearTimeout(mismatchTimer);\n      openCards = [];\n      matchedPairs = 0;\n      gameLocked = false;\n      matchMessage.textContent = \"A little note is waiting behind every pair. Start with any card, my love.\";\n      matchCount.textContent = \"0 of 6 pairs found\";\n      const deck = shuffle(reasons.flatMap(reason => [reason, reason]));\n      const cards = deck.map((reason, index) => {\n        const button = document.createElement(\"button\");\n        button.className = \"match-card\";\n        button.type = \"button\";\n        button.dataset.pair = reason.id;\n        button.setAttribute(\"aria-label\", `Face down card ${index + 1}`);\n        const inner = document.createElement(\"span\");\n        inner.className = \"match-card-inner\";\n        const back = document.createElement(\"span\");\n        back.className = \"match-card-back\";\n        back.textContent = \"♡\";\n        const face = document.createElement(\"span\");\n        face.className = \"match-card-face\";\n        const matchingImage = document.createElement(\"img\");\n        matchingImage.src = new URL(encodeURIComponent(reason.photo), photoFolder).href;\n        matchingImage.alt = \"\";\n        matchingImage.loading = \"eager\";\n        matchingImage.decoding = \"async\";\n        face.append(matchingImage);\n        inner.append(back, face);\n        button.append(inner);\n        return button;\n      });\n      memoryBoard.replaceChildren(...cards);\n    }\n\n    memoryBoard.addEventListener(\"click\", event => {\n      const card = event.target.closest(\".match-card\");\n      if (!card || gameLocked || card.disabled || openCards.includes(card)) return;\n      const reason = reasons.find(item => item.id === card.dataset.pair);\n      card.classList.add(\"is-flipped\");\n      card.setAttribute(\"aria-label\", `Revealed ${reason.label}`);\n      openCards.push(card);\n      if (openCards.length !== 2) return;\n      const [first, second] = openCards;\n      if (first.dataset.pair === second.dataset.pair) {\n        first.classList.add(\"is-matched\");\n        second.classList.add(\"is-matched\");\n        first.disabled = true;\n        second.disabled = true;\n        matchedPairs++;\n        matchCount.textContent = `${matchedPairs} of 6 pairs found`;\n        matchMessage.textContent = matchedPairs === reasons.length\n          ? \"You found them all! Every little card says the same thing: I am so lucky to love you. ♡\"\n          : reason.note;\n        openCards = [];\n        if (matchedPairs === reasons.length) celebrate();\n      } else {\n        gameLocked = true;\n        mismatchTimer = setTimeout(() => {\n          first.classList.remove(\"is-flipped\");\n          second.classList.remove(\"is-flipped\");\n          first.setAttribute(\"aria-label\", \"Face down card\");\n          second.setAttribute(\"aria-label\", \"Face down card\");\n          openCards = [];\n          gameLocked = false;\n        }, 850);\n      }\n    });\n    document.getElementById(\"restartGame\").addEventListener(\"click\", resetGame);\n\n    document.getElementById(\"wishGate\").addEventListener(\"toggle\", event => {\n      if (event.currentTarget.open) celebrate();\n    });\n    document.getElementById(\"celebrateAgain\").addEventListener(\"click\", celebrate);\n    try {\n      if (sessionStorage.getItem(\"birthdayIntroPlayed\") !== \"true\") {\n        sessionStorage.setItem(\"birthdayIntroPlayed\", \"true\");\n        setTimeout(celebrate, 450);\n      }\n    } catch (error) {\n      // The page and games still work without storage.\n    }\n\n    const photoFolder = new URL(\"images/photocards/\", document.baseURI);\n    const thumbFolder = new URL(\"images/photocards/thumbs/\", document.baseURI);\n    function thumbFor(url) {\n      return new URL(encodeURIComponent(filenameFromUrl(url)), thumbFolder).href;\n    }\n    // Bundled list keeps every photo visible even when a host does not show folder listings.\n    const photoFiles = [\n      \"20250216_033554.jpg\",\n      \"20250601_175526.jpg\",\n      \"20250602_171714.jpg\",\n      \"IMG-20241210-WA0163.jpg\",\n      \"IMG-20250120-WA0121.jpg\",\n      \"IMG-20250129-WA0505.jpg\",\n      \"IMG-20250203-WA0091.jpg\",\n      \"IMG-20250214-WA0009.jpg\",\n      \"IMG-20250226-WA0022.jpg\",\n      \"IMG-20250312-WA0084.jpg\",\n      \"IMG-20250413-WA0035.jpg\",\n      \"IMG-20250413-WA0051.jpg\",\n      \"IMG-20250413-WA0055.jpg\",\n      \"IMG-20250508-WA0106.jpg\",\n      \"IMG-20250508-WA0428.jpg\",\n      \"IMG-20250509-WA0028.jpg\",\n      \"IMG-20250509-WA0474.jpg\",\n      \"IMG_20250915_163927.jpg\",\n      \"IMG_20250928_200646.jpg\",\n      \"IMG_20250928_200935.jpg\",\n      \"IMG_20250928_201331.jpg\",\n      \"IMG_20250930_170627.jpg\",\n      \"IMG_20251001_163303.jpg\",\n      \"IMG_20251107_161526.jpg\",\n      \"IMG_20260228_212605.jpg\",\n      \"IMG_20260412_181945.jpg\",\n      \"IMG_20260414_174312.jpg\",\n      \"IMG_20260425_130837.jpg\",\n      \"IMG_20260504_212650.jpg\",\n      \"IMG_20260505_180052.jpg\",\n      \"IMG_20260829_092946.jpg\",\n      \"IMG_20260829_171933.jpg\",\n      \"IMG_20260908_165435.jpg\"\n    ];\n    resetGame();\n    const photoNotes = [\"you & me\", \"my favorite\", \"little moments\", \"so loved\", \"always us\", \"another sweet day\", \"forever a favorite\", \"our kind of magic\"];\n    const photoWall = document.getElementById(\"photoWall\");\n    const photoStatus = document.getElementById(\"photoStatus\");\n    const photoHint = document.getElementById(\"photoHint\");\n    const lanes = [...photoWall.querySelectorAll(\".photo-lane\")];\n    let galleryPhotos = [];\n\n    function filenameFromUrl(url) {\n      return decodeURIComponent(new URL(url).pathname.split(\"/\").pop());\n    }\n\n    async function discoverPhotocards() {\n      const names = new Set(photoFiles);\n      try {\n        const response = await fetch(photoFolder.href, { cache: \"no-store\" });\n        if (!response.ok || !(response.headers.get(\"content-type\") || \"\").includes(\"text/html\")) {\n          throw new Error(\"Folder listing unavailable\");\n        }\n\n        const listing = new DOMParser().parseFromString(await response.text(), \"text/html\");\n        const found = [...listing.querySelectorAll(\"a[href]\")]\n          .map(link => {\n            try { return new URL(link.getAttribute(\"href\"), response.url); }\n            catch (error) { return null; }\n          })\n          .filter(url =>\n            url &&\n            url.origin === photoFolder.origin &&\n            url.pathname.startsWith(photoFolder.pathname) &&\n            /\\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname)\n          )\n          .map(url => filenameFromUrl(url.href));\n        found.forEach(name => names.add(name));\n      } catch (error) {\n        // The bundled photos still work when a server does not list folders.\n      }\n      return [...names].map(name => new URL(encodeURIComponent(name), photoFolder).href);\n    }\n\n    function createPhotoSet(photos, accessible) {\n      const set = document.createElement(\"div\");\n      set.className = \"photo-set\";\n      const tilts = [-4, 3, -2, 4, -3, 2];\n\n      photos.forEach((url, index) => {\n        const card = document.createElement(\"a\");\n        card.className = \"photocard\";\n        card.href = url;\n        card.target = \"_blank\";\n        card.rel = \"noopener noreferrer\";\n        card.style.setProperty(\"--tilt\", tilts[index % tilts.length] + \"deg\");\n\n        const peg = document.createElement(\"span\");\n        peg.className = \"peg\";\n        peg.setAttribute(\"aria-hidden\", \"true\");\n        const image = document.createElement(\"img\");\n        image.src = thumbFor(url);\n        image.addEventListener(\"error\", () => { if (image.src !== url) image.src = url; }, { once: true });\n        if (filenameFromUrl(url) === \"IMG-20241210-WA0163.jpg\") image.classList.add(\"show-faces\");\n        image.alt = accessible ? `Photo from our collection, ${index + 1} of ${photos.length}` : \"\";\n        image.loading = index < 5 ? \"eager\" : \"lazy\";\n        image.decoding = \"async\";\n        const note = document.createElement(\"span\");\n        note.className = \"photocard-note\";\n        note.textContent = photoNotes[index % photoNotes.length];\n\n        if (!accessible) {\n          card.tabIndex = -1;\n          card.setAttribute(\"aria-hidden\", \"true\");\n        }\n        card.append(peg, image, note);\n        set.appendChild(card);\n      });\n      return set;\n    }\n\n    function fillLane(lane, photos, accessible) {\n      const track = lane.querySelector(\".photo-track\");\n      track.classList.remove(\"is-running\");\n      const firstSet = createPhotoSet(photos, accessible);\n      track.replaceChildren(firstSet);\n\n      const setWidth = firstSet.getBoundingClientRect().width;\n      if (!setWidth) return;\n      const copies = Math.max(2, Math.ceil(lane.clientWidth / setWidth) + 2);\n      for (let copy = 1; copy < copies; copy++) {\n        const duplicate = firstSet.cloneNode(true);\n        duplicate.setAttribute(\"aria-hidden\", \"true\");\n        duplicate.querySelectorAll(\"a\").forEach(card => {\n          card.tabIndex = -1;\n          card.setAttribute(\"aria-hidden\", \"true\");\n          card.querySelector(\"img\").loading = \"lazy\";\n          card.querySelector(\"img\").alt = \"\";\n        });\n        track.appendChild(duplicate);\n      }\n      track.style.setProperty(\"--loop-width\", setWidth + \"px\");\n      track.style.setProperty(\"--loop-duration\", Math.max(24, photos.length * 4) + \"s\");\n      track.classList.add(\"is-running\");\n    }\n\n    function renderPhotocards(photos) {\n      if (!photos.length) {\n        photoStatus.textContent = \"Add a photo to images/photocards to start the wall.\";\n        return;\n      }\n      photoWall.hidden = false;\n      photoStatus.hidden = true;\n      photoHint.hidden = false;\n      photoHint.textContent = `${photos.length} photos, shuffled just for you · hover to pause · tap to open.`;\n      const top = photos.length <= 8 ? photos : photos.filter((_, index) => index % 2 === 0);\n      const bottom = photos.length <= 8 ? [...photos].reverse() : photos.filter((_, index) => index % 2 === 1);\n      fillLane(lanes[0], top, true);\n      fillLane(lanes[1], bottom, photos.length > 8);\n    }\n\n    function preparePhoto(url) {\n      const image = new Image();\n      image.src = thumbFor(url);\n      if (image.decode) return image.decode().catch(() => {});\n      return new Promise(resolve => {\n        if (image.complete) return resolve();\n        image.onload = resolve;\n        image.onerror = resolve;\n      });\n    }\n\n    async function warmRemainingPhotos(photos) {\n      for (let index = 10; index < photos.length; index += 4) {\n        await Promise.all(photos.slice(index, index + 4).map(preparePhoto));\n      }\n    }\n\n    async function refreshPhotocards() {\n      const photos = await discoverPhotocards();\n      if (photos.length !== galleryPhotos.length || photos.some(url => !galleryPhotos.includes(url))) {\n        galleryPhotos = shuffle(photos);\n        await Promise.race([\n          Promise.all(galleryPhotos.slice(0, 10).map(preparePhoto)),\n          new Promise(resolve => setTimeout(resolve, 3500))\n        ]);\n        renderPhotocards(galleryPhotos);\n        warmRemainingPhotos(galleryPhotos);\n      }\n    }\n\n    refreshPhotocards();\n    window.addEventListener(\"focus\", refreshPhotocards);\n\n    let resizeTimer;\n    window.addEventListener(\"resize\", () => {\n      clearTimeout(resizeTimer);\n      resizeTimer = setTimeout(() => {\n        if (galleryPhotos.length) renderPhotocards(galleryPhotos);\n      }, 180);\n    });"];

export default function SurprisePage() {

  useEffect(() => runPageScripts(pageScripts), []);

  useEffect(() => {
    const loader = document.querySelector(".intro-loader");
    if (!loader || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      loader?.remove();
      return;
    }
    const removeLoader = window.setTimeout(() => {
      loader.classList.add("is-done");
      window.setTimeout(() => loader.remove(), 900);
    }, 1050);
    return () => window.clearTimeout(removeLoader);
  }, []);

  return <>{/* Page-specific styles are kept with their page component. */}<style>{pageStyles}</style>
  <div className="intro-loader" aria-hidden="true"><span className="loader-heart">♡</span><span className="loader-caption">a little world, just for you</span></div>
<a className="skip-link" href="#main">Skip to the birthday letter</a>
  <main id="main">
    <HeroAnimation />

    <section className="section photocards" id="photocards" aria-labelledby="photocards-title">
      <div className="container">
        <div className="photo-wall-heading" data-reveal>
          <div>
            <h2 className="section-title serif" id="photocards-title">Moments on <em>a string.</em></h2>
          </div>
          <p className="section-intro">A tiny wall of memories, always moving, always finding their way back to you.</p>
          <Sticker name="boy-surprised" spot="photos" delay={250} />
        </div>
        <div className="photo-wall" id="photoWall" aria-label="Scrolling photocards" hidden>
          <div className="photo-lane"><div className="photo-track"></div></div>
          <div className="photo-lane reverse"><div className="photo-track"></div></div>
        </div>
        <p className="photo-wall-hint" id="photoHint" hidden>Hover to pause · tap a photo to open it.</p>
        <p className="photo-fallback" id="photoStatus" role="status">Hanging up your photocards...</p>
      </div>
    </section>

    <section className="section moments" id="moments" aria-labelledby="moments-title">
      <div className="container">
        <div className="moments-header" data-reveal>
          <div>
            <h2 className="section-title serif" id="moments-title">Life feels sweeter <em>with you in it.</em></h2>
          </div>
          <p className="section-intro">It's the warmth, the laughter, and the comfort of simply being close to you. Those little moments are the ones I want to hold on to forever.</p>
        </div>
        <div className="memory-grid">
          <Sticker name="girl-sweet" spot="moments-girl" delay={200} />
          <Sticker name="boy-smirk" spot="moments-boy" flip delay={420} />
          <figure className="memory-card plush" data-reveal>
            <span className="tape" aria-hidden="true"></span>
            <img src="/images/photocards/IMG-20250413-WA0035.jpg" width="2252" height="1697" loading="lazy" decoding="async" alt="The two of us close together, with a kiss on the forehead" />
            <figcaption><span>the cozy moments</span>Being with you feels like home.</figcaption>
          </figure>
          <figure className="memory-card kiss" data-reveal style={{"--reveal-delay": "130ms"}}>
            <span className="tape mint" aria-hidden="true"></span>
            <img src="/images/photocards/IMG-20250509-WA0028.jpg" width="4000" height="2252" loading="lazy" decoding="async" alt="A kiss on the forehead by the sea" />
            <figcaption><span>the sweetest feeling</span>You make ordinary days feel special.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section className="section story" id="story" aria-labelledby="story-title">
      <span className="dream-star one" aria-hidden="true">✦</span>
      <span className="dream-star two" aria-hidden="true">✧</span>
      <div className="container">
        <div className="story-heading" data-reveal>
          <div>
            <h2 className="section-title serif" id="story-title">Little days, <em>big feelings.</em></h2>
          </div>
          <p className="section-intro">Some days become little landmarks in my heart. These are a few I always want to remember.</p>
        </div>
        <ol className="story-timeline">
          {/* Replace the chapter labels and memories with your real dates and stories whenever you're ready. */}
          <li data-reveal>
            <article className="story-card">
              <img src="/images/photocards/IMG-20250120-WA0121.jpg" width="2252" height="2768" loading="lazy" decoding="async" alt="The two of us by the sea" />
              <div className="story-card-body"><span className="story-date">Chapter 01 · by the sea</span><h3>Where time felt slower</h3><p>Just us, the breeze, and one of those moments I never wanted to end.</p></div>
            </article>
          </li>
          <li data-reveal style={{"--reveal-delay": "110ms"}}>
            <article className="story-card">
              <img src="/images/photocards/IMG_20260412_181945.jpg" width="3072" height="2055" loading="lazy" decoding="async" alt="The two of us together among pink flowers" />
              <div className="story-card-body"><span className="story-date">Chapter 02 · among the flowers</span><h3>A day in full bloom</h3><p>A bright little memory I wish I could fold up and keep in my pocket.</p></div>
            </article>
          </li>
          <li data-reveal style={{"--reveal-delay": "220ms"}}>
            <article className="story-card">
              <img src="/images/photocards/IMG_20260908_165435.jpg" width="2304" height="2477" loading="lazy" decoding="async" alt="The two of us sharing a sunny cafÃ© moment" />
              <div className="story-card-body"><span className="story-date">Chapter 03 · a sunny pause</span><h3>Our ordinary magic</h3><p>Even a simple day becomes a favorite story when I get to spend it with you.</p></div>
            </article>
          </li>
        </ol>
        <p className="story-note">And this is still only the beginning. ♡</p>
        <Sticker name="girl-in-love" spot="story" delay={150} />
      </div>
    </section>

    <section className="section words" id="words" aria-labelledby="words-title">
      <div className="container">
        <div className="words-header" data-reveal>
          <Sticker name="boy-thinking" spot="words-boy" delay={150} />
          <Sticker name="girl-dreamy" spot="words-girl" delay={380} />
          <h2 className="section-title serif" id="words-title">If I could put love <em>into words...</em></h2>
          <p className="section-intro">I'd fill every page with the ways you make my heart feel full. These little reminders say a piece of what I wish I could tell you every day.</p>
        </div>
        <div className="quote-grid">
          <figure className="quote-card" data-reveal>
            <span className="tape" aria-hidden="true"></span>
            <img src="/images/download%20(5).jpeg" width="692" height="692" loading="lazy" decoding="async" alt="Book page with a highlighted romantic line and small drawn hearts" />
            <figcaption>In every version of life, I'd still find my way to you.</figcaption>
          </figure>
          <figure className="quote-card" data-reveal style={{"--reveal-delay": "110ms"}}>
            <span className="tape mint" aria-hidden="true"></span>
            <img src="/images/download%20(6).jpeg" width="736" height="643" loading="lazy" decoding="async" alt="Book page with a pink ribbon drawing and a highlighted romantic passage" />
            <figcaption>You feel like home in a world that never stops moving.</figcaption>
          </figure>
          <figure className="quote-card" data-reveal style={{"--reveal-delay": "220ms"}}>
            <span className="tape" aria-hidden="true"></span>
            <img src="/images/download%20(7).jpeg" width="736" height="921" loading="lazy" decoding="async" alt="Book page with words about belonging circled in a pink heart" />
            <figcaption>My heart is happiest when it's close to yours.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section className="section play" id="play" aria-labelledby="play-title">
      <div className="container play-layout">
        <div className="play-intro" data-reveal>
          <h2 className="section-title serif" id="play-title">Let's play for <em>the little things.</em></h2>
          <p className="section-intro">Flip the cards to find matching little portraits. Every pair reveals a reason I love you.</p>
          <div className="game-note" aria-live="polite" aria-atomic="true">
            <span className="game-note-icon" aria-hidden="true">✦</span>
            <p id="matchMessage">A little note is waiting behind every pair. Start with any card, my love.</p>
          </div>
          <div className="game-controls">
            <span id="matchCount">0 of 6 pairs found</span>
            <button className="soft-button" id="restartGame" type="button">Shuffle and play again ↻</button>
          </div>
        </div>
        <Sticker name="girl-grumpy" spot="play-girl" delay={200} />
        <Sticker name="boy-grumpy" spot="play-boy" flip delay={420} />
        <div className="game-board" id="memoryBoard" aria-label="Memory matching game">
          <p className="game-loading">Preparing your cards...</p>
        </div>
      </div>
    </section>

    <section className="section wish" id="wish" aria-labelledby="wish-title">
      <div className="container wish-grid">
        <div className="wish-art" data-reveal>
          <span className="wish-seal" aria-hidden="true">♡</span>
          <Sticker name="girl-surprised" spot="wish" delay={350} />
          <div className="wish-photo">
            <img src="/images/photocards/IMG_20260908_165435.jpg" width="2304" height="2477" loading="lazy" decoding="async" alt="The two of us sharing a sunny moment at a cafe" />
          </div>
          <div className="wish-illustration">
            <img src="/images/photocards/IMG-20250120-WA0121.jpg" width="2252" height="2768" loading="lazy" decoding="async" alt="The two of us together by the sea" />
          </div>
        </div>
        <div className="wish-copy" data-reveal style={{"--reveal-delay": "140ms"}}>
          <h2 className="section-title serif" id="wish-title">Here's to all the joy <em>waiting for you.</em></h2>
          <p>I hope this year brings you gentle mornings, exciting adventures, dreams that come true, and a thousand reasons to smile. More than anything, I hope you always know how much you mean to me.</p>
          <div className="wish-note">“I love you more than words can say, i hope that i can give you everything you need in your life to make your life the best.”</div>
        </div>
      </div>
    </section>

    <section className="section future" id="future" aria-labelledby="future-title">
      <span className="dream-star one" aria-hidden="true">✧</span>
      <span className="dream-star two" aria-hidden="true">✦</span>
      <div className="container">
        <div className="future-heading" data-reveal>
          <Sticker name="boy-shy-grin" spot="future" delay={200} />
          <h2 className="section-title serif" id="future-title">So much more <em>to look forward to.</em></h2>
          <p className="section-intro">Pick a little note from our future jar. I hope we get to make every one of these memories together.</p>
        </div>
        <div className="future-grid" aria-label="Plans for us">
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-1"><span className="future-card-label">Little plan 01 · tap to open</span><span className="future-card-title">A new little adventure</span><span className="future-card-message" id="future-note-1" hidden>Let's go to a place where we can create our adventure memory together.</span></button>
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-2"><span className="future-card-label">Little plan 02 · tap to open</span><span className="future-card-title">A slow morning</span><span className="future-card-message" id="future-note-2" hidden>It's one of the unfulfilled wish from pondicherry that we have to spend a sunrise together.Let's do that one day.</span></button>
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-3"><span className="future-card-label">Little plan 03 · tap to open</span><span className="future-card-title">Sunset it is</span><span className="future-card-message" id="future-note-3" hidden>Since a sunrise is in the list lets go for a sunset also.</span></button>
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-4"><span className="future-card-label">Little plan 04 · tap to open</span><span className="future-card-title">Our movie night</span><span className="future-card-message" id="future-note-4" hidden>Even we have spend 2 years together we have never spend a movie night alone.Let's do that one day.</span></button>
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-5"><span className="future-card-label">Little plan 05 · tap to open</span><span className="future-card-title">A photo to recreate</span><span className="future-card-message" id="future-note-5" hidden>Let's return to one of our favorite places and take the same photo once more.</span></button>
          <button className="future-card" type="button" aria-expanded="false" aria-controls="future-note-6"><span className="future-card-label">Little plan 06 · tap to open</span><span className="future-card-title">The everyday stuff</span><span className="future-card-message" id="future-note-6" hidden>More walks, more laughter, more talks days that feel extraordinary because they're ours.Let's do that one day.</span></button>
        </div>
        <p className="future-note">Every little plan has the same favorite part: you. ♡</p>
      </div>
    </section>

    <section className="ending" aria-labelledby="ending-title" data-reveal>
      <div className="ending-wordmark" aria-hidden="true"><span>ALWAYS YOURS&nbsp; · &nbsp;</span><span>ALWAYS YOURS&nbsp; · &nbsp;</span><span>ALWAYS YOURS&nbsp; · &nbsp;</span><span>ALWAYS YOURS&nbsp; · &nbsp;</span></div>
      <div className="ending-content">
      <Sticker name="girl-kiss" spot="ending-girl" delay={200} />
      <Sticker name="boy-blush" spot="ending-boy" flip delay={450} />
      <div className="ending-heart" aria-hidden="true">♡</div>
      <p className="ending-kicker">A little wish, just for you</p>
      <h2 className="serif" id="ending-title" data-reveal>Make a wish, <em>my love.</em></h2>
      <p>Take a breath and think of something wonderful.</p>
      <details className="wish-gate" id="wishGate">
        <summary><span className="wish-before">Make a wish ✦</span><span className="wish-after">Wish made ✦</span></summary>
        <div className="wish-reveal">
          <h3 className="serif">Happy birthday,<br /><em>my favorite person in the whole world.</em></h3>
          <p>I love you more and more and moreeeeeeeeeeee</p>
          <div className="letter">
            <p>“If I could give you one gift, it would be to give you all the love I have and make you the happiest man alive with all my love”</p>
            <span>always, from me to you ♡</span>
          </div>
          <div className="ending-actions">
            <a className="button" href="letters.html">Open your letters <span aria-hidden="true">♡</span></a>
            <button className="soft-button" id="celebrateAgain" type="button">Celebrate again ✦</button>
          </div>
        </div>
      </details>
      </div>
    </section>
  </main>
  <div className="celebration-layer" id="celebrationLayer" aria-hidden="true"></div>
</>;
}

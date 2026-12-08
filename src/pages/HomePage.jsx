import { useEffect } from "react";
import pageStyles from "../styles/home.css?raw";
import { runPageScripts } from "../runPageScripts.js";

const pageScripts = ["const FIXED_PIN = \"1822\";\n    const dialog = document.getElementById(\"pinDialog\");\n    const dots = [...document.querySelectorAll(\".dot\")];\n    const message = document.getElementById(\"message\");\n    let entered = \"\";\n\n    function updateDots() {\n      dots.forEach((dot, index) => dot.classList.toggle(\"filled\", index < entered.length));\n      document.getElementById(\"dots\").setAttribute(\"aria-label\", `${entered.length} of 4 digits entered`);\n    }\n\n    function resetPin() {\n      entered = \"\";\n      message.textContent = \"\";\n      updateDots();\n    }\n\n    function addDigit(digit) {\n      if (entered.length >= FIXED_PIN.length) return;\n      message.textContent = \"\";\n      entered += digit;\n      updateDots();\n      if (entered.length === FIXED_PIN.length) {\n        if (entered === FIXED_PIN) {\n          try {\n            sessionStorage.setItem(\"birthdayUnlocked\", \"true\");\n          } catch (error) {\n            // Storage may be unavailable when the page is opened as a local file.\n          }\n          dialog.close();\n          document.querySelector(\".page\").classList.add(\"wish-made\");\n          const openButton = document.getElementById(\"loginButton\");\n          openButton.textContent = \"Your surprise is opening...\";\n          openButton.disabled = true;\n          document.getElementById(\"smallNote\").textContent = \"Your wish is coming true ♡\";\n          const reduceMotion = window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches;\n          if (!reduceMotion) {\n            const colors = [\"#9fc4da\", \"#eee5d2\", \"#bdd7e5\", \"#e7dcc4\"];\n            const shower = document.createDocumentFragment();\n            for (let index = 0; index < 42; index++) {\n              const piece = document.createElement(\"span\");\n              piece.className = \"unlock-piece\";\n              piece.style.setProperty(\"--x\", `${Math.random() * 100}%`);\n              piece.style.setProperty(\"--size\", `${6 + Math.random() * 6}px`);\n              piece.style.setProperty(\"--drift\", `${(Math.random() - .5) * 170}px`);\n              piece.style.setProperty(\"--spin\", `${(Math.random() - .5) * 900}deg`);\n              piece.style.setProperty(\"--duration\", `${1.3 + Math.random() * .5}s`);\n              piece.style.setProperty(\"--delay\", `${Math.random() * .25}s`);\n              piece.style.setProperty(\"--color\", colors[index % colors.length]);\n              shower.append(piece);\n            }\n            document.querySelector(\".page\").append(shower);\n          }\n          setTimeout(() => { window.location.href = \"surprise.html\"; }, reduceMotion ? 150 : 1700);\n        } else {\n          message.textContent = \"That number isn't right. Try again.\";\n          entered = \"\";\n          updateDots();\n        }\n      }\n    }\n\n    document.getElementById(\"loginButton\").addEventListener(\"click\", () => {\n      resetPin();\n      dialog.showModal();\n    });\n    document.getElementById(\"closeButton\").addEventListener(\"click\", () => dialog.close());\n    document.getElementById(\"keypad\").addEventListener(\"click\", (event) => {\n      const digit = event.target.closest(\"[data-digit]\")?.dataset.digit;\n      if (digit !== undefined) addDigit(digit);\n    });\n    document.getElementById(\"deleteButton\").addEventListener(\"click\", () => {\n      entered = entered.slice(0, -1);\n      message.textContent = \"\";\n      updateDots();\n    });\n    dialog.addEventListener(\"keydown\", (event) => {\n      if (/^[0-9]$/.test(event.key)) addDigit(event.key);\n      if (event.key === \"Backspace\") {\n        entered = entered.slice(0, -1);\n        message.textContent = \"\";\n        updateDots();\n      }\n    });"];

export default function HomePage() {
  useEffect(() => runPageScripts(pageScripts), []);

  useEffect(() => {
    const page = document.querySelector(".page");
    if (!page) return;

    let scrollCount = 0;
    let wheelGestureActive = false;
    let wheelGestureTimer;
    let touchStartY = null;
    let celebrationStarted = false;

    const celebrate = () => {
      if (celebrationStarted) return;
      celebrationStarted = true;
      page.classList.add("candles-blown");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const colors = ["#e94d70", "#55a8f0", "#ffd45b", "#70c580", "#b74fa0"];
      const pieces = document.createDocumentFragment();
      for (let index = 0; index < 72; index += 1) {
        const piece = document.createElement("span");
        piece.className = "wish-confetti";
        piece.style.setProperty("--x", `${Math.random() * 100}vw`);
        piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 30}vw`);
        piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 1080}deg`);
        piece.style.setProperty("--fall-duration", `${2.5 + Math.random() * 1.2}s`);
        piece.style.setProperty("--fall-delay", `${Math.random() * 0.7}s`);
        piece.style.setProperty("--confetti-color", colors[index % colors.length]);
        pieces.append(piece);
      }
      document.body.append(pieces);
      window.setTimeout(() => document.querySelectorAll(".wish-confetti").forEach(piece => piece.remove()), 5000);
    };

    const countScroll = () => {
      if (celebrationStarted) return;
      scrollCount += 1;
      if (scrollCount >= 2) celebrate();
    };

    const onWheel = event => {
      if (event.deltaY < 14) return;
      if (wheelGestureActive) {
        window.clearTimeout(wheelGestureTimer);
      } else {
        wheelGestureActive = true;
        countScroll();
      }
      wheelGestureTimer = window.setTimeout(() => { wheelGestureActive = false; }, 550);
    };

    const onTouchStart = event => { touchStartY = event.changedTouches[0]?.clientY ?? null; };
    const onTouchEnd = event => {
      const endY = event.changedTouches[0]?.clientY;
      if (touchStartY !== null && endY !== undefined && touchStartY - endY > 35) countScroll();
      touchStartY = null;
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(wheelGestureTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return <>{/* Page-specific styles are kept with their page component. */}<style>{pageStyles}</style>
<main className="page">
    <div className="bunting" aria-hidden="true">
      <span className="flag" style={{"--flag-color": "#b9d5e4"}}></span><span className="flag" style={{"--flag-color": "#e6deca"}}></span><span className="flag" style={{"--flag-color": "#d9eaf2"}}></span><span className="flag" style={{"--flag-color": "#e8dfca"}}></span><span className="flag" style={{"--flag-color": "#b9d5e4"}}></span><span className="flag" style={{"--flag-color": "#e6deca"}}></span><span className="flag" style={{"--flag-color": "#d9eaf2"}}></span><span className="flag" style={{"--flag-color": "#e8dfca"}}></span><span className="flag" style={{"--flag-color": "#b9d5e4"}}></span>
    </div>
    <span className="balloon balloon-one" aria-hidden="true"></span><span className="balloon balloon-two" aria-hidden="true"></span><span className="balloon balloon-three" aria-hidden="true"></span>
    <span className="floating-star star-one" aria-hidden="true">&#10022;</span><span className="floating-star star-two" aria-hidden="true">&#10022;</span><span className="floating-star star-three" aria-hidden="true">&#10022;</span>
    <span className="confetti" style={{top: "18%", left: "27%", "--confetti-color": "#9fc4da", "--angle": "25deg"}} aria-hidden="true"></span>
    <span className="confetti" style={{top: "76%", left: "5%", "--confetti-color": "#e7dcc4", "--angle": "-32deg"}} aria-hidden="true"></span>
    <span className="confetti" style={{top: "14%", right: "11%", "--confetti-color": "#bdd7e5", "--angle": "-21deg"}} aria-hidden="true"></span>
    <span className="confetti" style={{bottom: "11%", right: "23%", "--confetti-color": "#eee5d2", "--angle": "36deg"}} aria-hidden="true"></span>
    <section className="shell" aria-labelledby="title">
      <div className="art" aria-hidden="true">
        <span className="art-sparkle one">&#10022;</span><span className="art-sparkle two">&#10022;</span><span className="art-sparkle three">&#10022;</span>
        <p className="art-heading">it's your day!</p>
        <div className="cake">
          <div className="plate"></div><div className="cake-bottom"></div><div className="cake-top"></div><div className="icing"></div>
          <span className="candle one"></span><span className="candle two"></span><span className="candle three"></span>
        </div>
        <p className="art-note">Scroll twice to make a wish</p>
      </div>
      <div className="content">
      <span className="stamp">Made with love</span>
      <h1 id="title">A little <em>birthday</em> surprise</h1>
      <p className="description" id="intro">A little world made just for you is waiting on the other side. Enter your secret number and let the celebration begin!</p>
      <button className="primary" id="loginButton" type="button">Unwrap your surprise <span className="primary-arrow" aria-hidden="true">&#8594;</span></button>
      <p className="small-note" id="smallNote">A tiny secret, just for you &#9825;</p>
      </div>
    </section>
  </main>

  <dialog id="pinDialog" aria-labelledby="dialogTitle">
    <div className="dialog-inner">
    <div className="dialog-top"><button className="close" id="closeButton" type="button" aria-label="Close">&times;</button></div>
    <div className="lock-badge" aria-hidden="true">&#128274;</div>
    <h2 id="dialogTitle">Your secret code</h2>
    <p className="hint">Enter the 4-digit PIN to unwrap your surprise</p>
    <div className="dots" id="dots" aria-label="0 of 4 digits entered">
      <span className="dot"></span><span className="dot"></span><span className="dot"></span><span className="dot"></span>
    </div>
    <p className="message" id="message" role="status" aria-live="polite"></p>
    <div className="keypad" id="keypad" aria-label="Number keypad">
      <button className="key" type="button" data-digit="1">1</button>
      <button className="key" type="button" data-digit="2">2</button>
      <button className="key" type="button" data-digit="3">3</button>
      <button className="key" type="button" data-digit="4">4</button>
      <button className="key" type="button" data-digit="5">5</button>
      <button className="key" type="button" data-digit="6">6</button>
      <button className="key" type="button" data-digit="7">7</button>
      <button className="key" type="button" data-digit="8">8</button>
      <button className="key" type="button" data-digit="9">9</button>
      <span className="key empty" aria-hidden="true"></span>
      <button className="key" type="button" data-digit="0">0</button>
      <button className="key action" type="button" id="deleteButton" aria-label="Delete last digit">Delete</button>
    </div>
    </div>
  </dialog>
</>;
}

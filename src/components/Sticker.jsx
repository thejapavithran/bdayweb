// A decorative chibi sticker that pops in on scroll and gently bobs.
// Images live in public/images/stickers/<name>.png.
// Position each one with a `sticker--<spot>` class in surprise.css.
export default function Sticker({ name, spot, flip = false, delay = 0 }) {
  return (
    <span
      className={`sticker sticker--${spot}${flip ? " is-flipped" : ""}`}
      data-reveal
      aria-hidden="true"
      style={{ "--reveal-delay": `${delay}ms`, "--bob-delay": `${-(delay % 4000) / 1000}s` }}
    >
      <img src={`/images/stickers/${name}.png`} alt="" loading="lazy" decoding="async" draggable="false" />
    </span>
  );
}

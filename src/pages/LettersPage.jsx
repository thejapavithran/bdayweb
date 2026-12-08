import { useEffect } from "react";
import pageStyles from "../styles/letters.css?raw";
import { runPageScripts } from "../runPageScripts.js";

const pageScripts = ["try {\n      if (sessionStorage.getItem(\"birthdayUnlocked\") !== \"true\") {\n        window.location.replace(\"index.html\");\n      }\n    } catch (error) {\n      // Some browsers disable storage for pages opened directly from a local file.\n    }\n    if (\"IntersectionObserver\" in window && !window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches) {\n      document.documentElement.classList.add(\"motion-ready\");\n    }", "const cards = [...document.querySelectorAll(\".letter-card\")];\n    cards.forEach((card, index) => {\n      card.setAttribute(\"data-reveal\", \"\");\n      card.style.setProperty(\"--reveal-delay\", (index % 3) * 110 + \"ms\");\n    });\n    if (document.documentElement.classList.contains(\"motion-ready\")) {\n      const revealObserver = new IntersectionObserver(entries => {\n        entries.forEach(entry => {\n          if (entry.isIntersecting) {\n            entry.target.classList.add(\"is-visible\");\n            revealObserver.unobserve(entry.target);\n          }\n        });\n      }, { threshold: .12, rootMargin: \"0px 0px -3% 0px\" });\n      document.querySelectorAll(\"[data-reveal]\").forEach(element => revealObserver.observe(element));\n    }"];

function addReadMoreControls() {
  const dialog = document.createElement("dialog");
  dialog.className = "letter-dialog";
  dialog.setAttribute("aria-labelledby", "letter-dialog-title");

  const paper = document.createElement("article");
  paper.className = "letter-paper";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "letter-dialog-close";
  closeButton.setAttribute("aria-label", "Close letter");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => dialog.close());

  const decorations = document.createElement("div");
  decorations.className = "letter-paper-decor";
  decorations.setAttribute("aria-hidden", "true");
  decorations.textContent = "♡  ✦  💌";

  const ribbon = document.createElement("div");
  ribbon.className = "letter-ribbon";
  ribbon.setAttribute("aria-hidden", "true");
  ribbon.textContent = "A little note for you";

  const date = document.createElement("p");
  date.className = "letter-paper-date";
  const title = document.createElement("h2");
  title.id = "letter-dialog-title";
  const body = document.createElement("p");
  body.className = "letter-paper-body";
  const signature = document.createElement("p");
  signature.className = "letter-paper-signature";

  paper.append(closeButton, decorations, ribbon, date, title, body, signature);
  dialog.append(paper);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  document.body.append(dialog);

  document.querySelectorAll(".letter-card").forEach((card, index) => {
    const paragraph = card.querySelector(":scope > p");
    if (!paragraph) return;

    paragraph.classList.add("letter-preview");
    paragraph.id = `letter-body-${index + 1}`;

    const day = card.querySelector(".day");
    const heading = card.querySelector("h3");
    const signoff = card.querySelector(".signature");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "read-more";
    button.textContent = "Read more";
    button.addEventListener("click", () => {
      date.textContent = day?.textContent ?? "A little note";
      title.textContent = heading?.textContent ?? "A letter for you";
      body.textContent = paragraph.textContent;
      signature.textContent = signoff?.textContent ?? "With all my love ♡";
      dialog.showModal();
    });

    paragraph.insertAdjacentElement("afterend", button);
  });
}

export default function LettersPage() {
  useEffect(() => {
    runPageScripts(pageScripts);
    addReadMoreControls();
  }, []);

  return <>{/* Page-specific styles are kept with their page component. */}<style>{pageStyles}</style>
<header className="topbar">
    <a className="brand" href="surprise.html#top">for you <span aria-hidden="true">♡</span></a>
    <nav aria-label="Main navigation">
      <a href="surprise.html#top">Back to surprise</a>
      <a href="letters.html" aria-current="page">Letters for you</a>
    </nav>
  </header>

  <main>
    <section className="hero" aria-labelledby="page-title">
      <div className="container hero-grid">
        <div className="hero-copy" data-reveal>          <h1 id="page-title">Letters <em>for you.</em></h1>
          <p>For the days you need a smile, a little comfort, or a reminder that you are loved. There will always be a note here with your name on my heart.</p>
          <a className="hero-link" href="#letters">Read your letters <span aria-hidden="true">↓</span></a>
          <p className="mood-prompt">Open one when you need...</p>
          <div className="mood-links" aria-label="Find a letter for your mood">
            <a href="#letter-smile">a smile ✨</a>
            <a href="#letter-hug">a hug ♡</a>
            <a href="#letter-courage">a little courage ✦</a>
          </div>
        </div>
        <div className="envelope-scene" data-reveal style={{"--reveal-delay": "140ms"}} aria-hidden="true">
          <span className="doodle one">✦</span><span className="doodle two">✧</span><span className="doodle three">♡</span>
          <div className="tiny-note"></div>
          <div className="envelope"><span className="seal">♡</span></div>
          <p className="scene-caption">a little love, sealed just for you</p>
        </div>
      </div>
    </section>

    <section className="notes" id="letters" aria-labelledby="letters-title">
      <div className="container">
        <div className="notes-heading" data-reveal>
          <div>            <h2 id="letters-title">One day, <em>one little letter.</em></h2>
          </div>
          <p>These cards are small, but every word in them comes with so much love.</p>
        </div>

        <div className="letter-grid">
          {/* To add a daily note: copy an entire letter-card article, then edit its day, title, and paragraphs. */}
          <article className="letter-card" id="letter-smile">
            <span className="day">12.10.26</span>
            <h3>It was the excitement in your eyes....</h3>
            <p>Even it was a tough day for me you made this day very special. The way you had that much excitement when you ordered my phone reminded me that you are the person who will always cheer for all of my small and big wishes or dreams and im going to cheer you up for yours also. You are the only one who will always support me and encourage me to do something which i really love. Let's say that its cheesy but who else will listen to my cheesy lines , my dear husband its a request !! stop spending too much money for my video shooting, lets save that money do do something together and have our time. And by the way as always "you were looking handsome today"</p>
            <span className="signature">With love, always ♡</span>
          </article>

          <article className="letter-card" id="letter-courage">
            <span className="day">13.10.26</span>
            <h3>A little reminder</h3>
            <p>I'm proud of you — of who you are and all the quiet effort you make. Please be gentle with yourself today. You deserve that kindness too.Sometimes i feels like people keep using you for their need, not all but some. Just can't help but feel sad about that. But gradually you will see that keeping you first will never take your kindness away. Just remember one thaing that i will always stand by you no matter what the situation is.So keep coming for me. And 3 more days to go!!!</p>
            <span className="signature">Forever cheering for you ♡</span>
          </article>

          <article className="letter-card" id="letter-hug">
            <span className="day">14.10.2026</span>
            <h3>Seeing you happy makes my day!!</h3>
            <p>I just love the way you are happy after fulfilling my dreams.As always i ruined your surprise i'm sorry , next time for sure i won't spoil it and act like surprised. Finallyyy!!!! its like a dream came true that i got the phone and its was really fast than expected. You were way more excited than i expected than me , cute!!. Love you moreeeeeeee.</p>
            <span className="signature">Your person ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">15.10.26</span>
            <h3>As always you win!!</h3>
            <p>Thought that i can setup the phone my own but what to do it will always goes in your way. just like you said you got to do the setup yourself, happy? One day i'm going to buy you everything you want and make you happy like this, but i know you dont want happiness by getting to things but i want to spoil you. And ill buy you everything you like. That will be my motive after getting a good job. I had so many plans for your bday but this iphone purchase ruined it. But for sure ill get that thing one day. Not mentioning the thing just keeping it as a surprise till i get that for you.</p>
            <span className="signature">For all our little moments ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">16.10.26</span>
            <h3>You changed me !!</h3>
            <p>Still i can remember the girl who was always silent in a crowd, but now she's confident and brave. You made me believe in myself, and for that, I'll always be grateful. I don't know what I would have done without you. If you didn't come to my life, I would have been that silent girl forever. You complete me.But one thing im very sure that this change will last forever.Today i was very loud and still i can't process how i did that. All thanks to you. Thank you for bringing me out of that shell. yayyyy... we are going to spend this weekend together, i'm excited. Just take care of youre self too. I don't like to see you in a bad situation , so if you want to make me happy jut be happy yourself. LOVE YOU MOREEEEEEE.....</p>
            <span className="signature">Always in your corner ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">21.10.26</span>
            <h3>Miss you already....</h3>
            <p>Loved each and every moment we shared. Finally got the chance to make you something to eat. Feels like it ended way too early...Im just sad that you didn't said that you were hungry after having that shavarma, please don't do that, you could have told me. Never ever do than again.Okay one wish was about a movie data alone, that came true. But lets just keep that as a wish and go for more movies together. I.m scared that i will loose my phone case, but hopefully i will grt it , i wish. Lets see and once more it was the beautiful days we have spent together. LOVE YOU MOREEEEEEE....</p>
            <span className="signature">With all my love ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">26.10.26</span>
            <h3>You were always right in my life...</h3>
            <p>I know shifting room will be a bad decision.But i don't know what else i have to do to make everything under control.The main problem was i just don't know hoe to manage my expense. After paying 7000 as rent and 2500 as EMI ,i won't be able to survive with just 500 rupees.And since taking this phone was on me i want to take the responsibility to pay the billl myself.I love to live with my own money. I don't like asking money from someone, even that's my own father or brother.It was always my dream to become a successful daughter and give all the love they gave me .And i am ready to face hardships to make my wish to fulfill. I know that you don't like this,but lets just hope that this won't turn out to be the bad decision. My main problem is wifi and i wont be able to iron my clothes.But hopefully i will bring my ironbox by next week.Actually i don't want this to be like my diary but some cute letters for you ,so i don't know im really worried about you. You are not well and the migrane keeps coming back.Need to fix your eyesight issue asap so that hopefully your migrane issue will also get better. Don't overthink alot just stay healthy, atleast one of us need to stay healthy otherwise whose gonna handle everything.I just hope allah will take all your illness away and make you healthy and happy forever. You are the best and the purest .... love you more and more and more...</p>
            <span className="signature">With all my love ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">29.10.26</span>
            <h3>I'm sorry....</h3>
            <p>I'm so sorry, today was one of the worst day in my life. I didn't sleep properly it was really bad period. It was hurting like hell and couldn't do anything other than bearing the pain.I didn't want to stay mad at you for forgetting my food since you just forget it while getting busy in work, but still that was bad. Anyways i was in a bad mood and you didn't get me food that made it the worst.So keeping it aside my reel got rejected by the brillare team as they want some problem solving reel so that the audiance will engage, i think i need to change my shooting style. But i'm not that talended, i started it for fun but have never thought this could be this hard. That was one of the worst moment of the day, but anyways i got 2 more days to come up with a new concept.I didn't know that this love letters will turn out to be my diary, but lets just make this as a note where i will share our things of the day. And one thing i'm really worried about is your eyesight problem. I don't know but you are in a bad mood now a days. you are in your own world thinking something and doing something. I'm not complaining but i just know that something is really bothering you. If thats about your eyesight we are getting it checked by this sat itself.I just miss my playful and goofy boyfriend who annoys me everytime,eventhough i love it. Just don't change your behaviour or i don't know how to word that. I just love the playful and happy version of you. I always wish i could see that same person through out life. The best person i met in my entire life. Before you it was always my mom who was the best and nicest person for me, but now its you and always will be you. Don't change your playfullness behaviour, let's say that i hate it when you are too friendly with girls so don't get too friendly with them. You can have as many friends , but only boys ...but the female friends you made before i met you are okay but no more new female friends.Okay lets stop this blabbering and Happy birthday since you will be reading this on your birthday.Love you a lotttttttttttt, ummmmaaaaaaaaahhhhhhhhh.... </p>
            <span className="signature">With all my love ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">14.11.26</span>
            <h3>Its been a while.....</h3>
            <p>Hi,I missed you a lot today, but its your family time so i thought not to disturb you today, still waiting for your call or a message. Now a days your mood is always changing, you are stressed about something, i feel like i lost the cheerful person in you. Even you don;t know the reason behind this change that confuses me. But i hope one day you will be back like before , more cheerful and happy. Let's just hope this family outing will bring back the cheerful you back. And i wanted to buy you the newbalance shoes as your birthday gift. But since i bought my new phone all the savings are gone. Still trying to save some money for that. Even if i couldn't give you that shoes on your bday i will definitely buy that shoes one and and gift you.It is in my wishlist from the day i saw that shoes online and was hoping you buy you one day, so i thought why not gift that shoes on your bday it self. For now i'm not sure i can buy that before bday but i will definitely one day that shoes will be yours.Love you more... </p>
            <span className="signature">With all my love ♡</span>
          </article>

          <article className="letter-card">
            <span className="day">01.12.26</span>
            <h3>Was not planning to write today, but here we goooo.....</h3>
            <p>Since my dear boyfriend (sorry husband since you love that) is a bid sad and i'm damm sure that i won't be able to sleep peacefully today since you are sad i thought why not to write a letter.So listen up and never ever become sad when i say i love my mom or dad or anyone other than you more.... like you are my everything and you are not in the list, you already have your position and no one can replace that. Just don't get upset when i say something like that again. I don't know how to say say or prove this, but i just wan't to say that ofcourse my mom is will always comes before me but not before you. And don't ever say that i says that you are number one since i just want to make you happy. I love you the most and how can you just say things like that which makes my words less valuable. I have said many things before, but it feels like i just want to make you happy only but have given no feeling for any of the words i have told. When you say something like that it shouln't make you say it should make me upset, that i'm not proving my words. Anywaya making you happy is not the only thing i want to do to you, instead i want you to feel all the words that says to make you happy is want i truly meant. Anyways please dont be sad, i will try to speak carefully and don't let you get hurt by my words. Love you more......</p>
            <span className="signature">With all my love ♡</span>
          </article>

        </div>
        <aside className="pocket-note" aria-label="A little reminder">
          <span className="pocket-icon" aria-hidden="true">♡</span>
          <p><strong>P.S.</strong> Come back whenever you need a little warmth. These words are yours to keep, today and every day.</p>
        </aside>
      </div>
    </section>

    <section className="closing">
      <div className="closing-heart" aria-hidden="true">♡</div>
      <p className="quote" data-reveal>“There is always more I want to tell you, and always another day to love you.”</p>
      <a href="surprise.html#top">Back to the birthday surprise ↑</a>
      <footer>More letters to come, with all my love ♡</footer>
    </section>
  </main>
</>;
}

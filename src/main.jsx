import React from "react";
import { createRoot } from "react-dom/client";
import HomePage from "./pages/HomePage.jsx";
import SurprisePage from "./pages/SurprisePage.jsx";
import LettersPage from "./pages/LettersPage.jsx";

const path = window.location.pathname.toLowerCase();
const Page = path.endsWith("surprise.html") ? SurprisePage
  : path.endsWith("letters.html") ? LettersPage
  : HomePage;

createRoot(document.getElementById("root")).render(<Page />);

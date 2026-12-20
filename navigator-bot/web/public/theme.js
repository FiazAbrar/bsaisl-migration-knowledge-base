/* The page has one colour theme: dark. Set before the page is drawn, so it never flashes light,
   and a light or dark choice saved by an older version of the page is forgotten. Kept tiny. */
(function () {
  document.documentElement.setAttribute("data-theme", "dark");
  try {
    localStorage.removeItem("navigator.theme");
  } catch (e) { /* storage blocked: nothing saved to forget */ }
})();

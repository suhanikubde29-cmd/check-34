/* ================== CONFIG ================== */
var EXIT_URL = "https://www.google.com";

/* ================== PAGE TRANSITION SAFETY NET ================== */
/* Guarantees a page transition can never leave the visitor stuck looking
   at a frozen old page. If the transition hasn't finished within 400ms,
   we force it to end and show the real page immediately. */
window.addEventListener('pagereveal', function (e) {
  if (!e.viewTransition) { return; }
  var kill = setTimeout(function () {
    try { e.viewTransition.skipTransition(); } catch (err) {}
  }, 400);
  function clear() { clearTimeout(kill); }
  e.viewTransition.finished.then(clear, clear);
});

/* Same guard on the way out: if the page we're leaving stalls while the
   browser takes its snapshot, don't let it hold up the navigation. */
window.addEventListener('pageswap', function (e) {
  if (!e.viewTransition) { return; }
  setTimeout(function () {
    try { e.viewTransition.skipTransition(); } catch (err) {}
  }, 400);
});

/* ================== GPT AD DISPLAY ================== */
/* Slots are defined inline in <head>, and the TOP ad's display() now fires
   right after the top ad div — that call is what sends the ad request, and
   with Single Request enabled it fetches BOTH ads at once. By the time this
   runs, the bottom creative has usually already arrived, so this just
   paints it. */
googletag.cmd.push(function () {
  googletag.display('div-gpt-ad-1787049302190-0');
});

function trackDecline(stepName) {
  if (window.gtag) {
    gtag('event', 'decline', {
      step: stepName,
      page_path: location.pathname
    });
  }
}

/* ================== GEO DETECTION (country-verification page only) ================== */
function detectRegion() {
  var countryData = {
    GB: { flag: "🇬🇧", name: "United Kingdom", short: "the UK" },
    CA: { flag: "🇨🇦", name: "Canada", short: "Canada" },
    US: { flag: "🇺🇸", name: "United States", short: "the US" }
  };

  fetch("https://ipapi.co/json/")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      var code = data && data.country_code;
      var info = countryData[code] || countryData.US;
      applyRegion(info);
    })
    .catch(function () {
      applyRegion(countryData.US);
    });
}

function applyRegion(info) {
  var flagEl = document.getElementById("regionFlag");
  var nameEl = document.getElementById("regionName");
  var enterBtn = document.getElementById("regionEnterBtn");
  var exitBtn = document.getElementById("regionExitBtn");
  if (!flagEl) { return; }
  flagEl.textContent = info.flag;
  nameEl.textContent = info.name;
  enterBtn.textContent = "I am in " + info.short + " — Enter";
  exitBtn.textContent = "I am not in " + info.short + " — Exit";
}

/* ================== HUMAN CHECK ANIMATION (human-verification page only) ================== */
function runHumanCheck() {
  var visual = document.getElementById('verifyVisual');
  var bar = document.getElementById('verifyBar');
  if (!visual) { return; }
  visual.classList.add('show');
  setTimeout(function () {
    bar.style.width = '100%';
  }, 30);
}

/* ================== PAGE TRANSITION ================== */
var pageLoadTime = Date.now();
var SKELETON_MS = 1500;

function goToNextPage(url) {
  var loadingEl = document.getElementById('loadingState');
  var cardEl = document.querySelector('.card');
  if (loadingEl && cardEl) {
    cardEl.style.display = 'none';
    loadingEl.classList.add('active');
  }
  setTimeout(function () {
    window.location.href = url;
  }, SKELETON_MS);
}

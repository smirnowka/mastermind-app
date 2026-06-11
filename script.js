
const colors = ["r", "g", "b", "y", "o", "p"];
const CODE_LENGTH = 4;
const MAX_ROUNDS = 12;
let FINISH = false;
let activeInput = null; // Speichert das aktuell angetippte Feld
const secretResulat = [];
let level = 1;

function genColor() {
  secretResulat.length = 0;
  do {
    let i = Math.floor(Math.random() * colors.length);
    if (!secretResulat.includes(colors[i])) {
      secretResulat.push(colors[i]);
    }

  } while (secretResulat.length < CODE_LENGTH)
  return secretResulat;
}

function createRowSecret(event) {
  const btn = event.target;
  const row = document.getElementById("solution");
  if (btn.textContent == "Lösung anzeigen") {
    btn.textContent = "Lösung verstecken"

    row.innerHTML = "";
    for (let input of secretResulat) {

      const inp = document.createElement("input");
      inp.className = "game-input";
      inp.maxLength = 1;
      inp.disabled = true;
      inp.setAttribute("value", input);
      row.appendChild(inp);
    }
  } else {
    btn.textContent = "Lösung anzeigen";
    row.innerHTML = "";
  }

}


function buildBoard() {
  FINISH = false;
  const board = document.getElementById("board");
  board.innerHTML = "";
  for (let r = 0; r < MAX_ROUNDS; r++) {
    const row = document.createElement("div");
    row.className = "row";
    for (let c = 0; c < CODE_LENGTH; c++) {
      const inp = document.createElement("input");
      inp.className = "game-input";
      inp.maxLength = 1;
      inp.readOnly = true; // WICHTIG: Verhindert die Handy-Tastatur!
      inp.disabled = (r !== 0);
      // Hier tauschen wir 'keyup' gegen 'click' aus:
      inp.addEventListener("click", openColorPicker);
      row.appendChild(inp);
    }

    const btn = document.createElement("button");
    btn.className = "check-btn";
    btn.textContent = "✅ Prüfen";
    btn.disabled = (r !== 0);
    btn.addEventListener('click', checkInput);
    // wird zu checkInput verschoben
    //btn.addEventListener('click', prepareNextRow);
    row.appendChild(btn);

    const result = document.createElement("span");
    result.className = "result";
    row.appendChild(result);
    board.appendChild(row);
  }

}

function onInputKeyUp(event) {
  const el = event.target;
  let value = el.value;
  const v = value.toLowerCase();
  if (colors.includes(v)) {
    el.setAttribute("value", v);
  } else {
    el.removeAttribute("value");
    el.value = '';
  }
}

//event ist das Ereignis selbst (das gesamte Datenpaket über den Klick).
function checkInput(event) {
  //event.target ist das eigentliche HTML-Element, das den Klick abbekommen hat (in meinem Fall der Button).
  const el = event.target;
  el.disabled = true;
  let div = el.parentElement;
  let arrInputs = div.getElementsByClassName("game-input");
  const currentRowArray = [];
  let exact = 0;
  let near = 0;

   // LEVEL 2
  if (level === 2) {
    // Es darf keine gleiche Farbe vorkommen
    let rowArray = Array.from(arrInputs).map(input => input.value);
    
    // Schleife mit let i und rowArray
    for (let i = 0; i < rowArray.length; i++) {
      // Wir prüfen im Rest des Arrays (slice(i + 1))
      if(rowArray.includes('')){
        alert("Alle Felder sollen ausgewählt sein!");
        el.disabled = false; // WICHTIG: Button wieder freigeben!
        return;
      }
      if (rowArray.slice(i + 1).includes(rowArray[i])) {
        alert("Geht nicht, gleiche Farbe!");
        el.disabled = false; // WICHTIG: Button wieder freigeben!
        return;
      }
    }
  }
  for (let i = 0; i < arrInputs.length; i++) {

    currentRowArray.push(arrInputs[i].value);
    if (arrInputs[i].value === secretResulat[i]) {
      exact++;
    } else {
      if (secretResulat.includes(arrInputs[i].value)) {
        near++
      }
    }
    arrInputs[i].disabled = true;
  }
  setFeedbackDOM(exact,near,div);
  
  if (exact === secretResulat.length) {
    FINISH = true;
    alert("🎉 YAY! Du hast den Code geknackt! 🏆");
    const winnerImage = document.getElementById("winner-img");
    winnerImage.classList.remove("hidden");
    level++;
  } else {
    prepareNextRow(event);
  }

}
function setFeedbackDOM(exact, near, div) {
  const box = div.querySelector('.result');
  box.classList.add('feedback-box');
  for(let i = 0; i< exact; i++){
    const circle = document.createElement('div');
    circle.classList.add('hint','black');
    box.appendChild(circle);
  }
  for(let i = 0; i< near; i++){
    const circle = document.createElement('div');
    circle.classList.add('hint','white');
    box.appendChild(circle);
  }
  
}

function prepareNextRow(event) {
  if (FINISH == false) {
    let parentDiv = event.target.parentElement.nextElementSibling;
    if (parentDiv == null) {
      alert("Oh nein! 🙈 Leider keine Versuche mehr frei. Probier es gleich nochmal!");
      return;
    }
    let childs = parentDiv.children;
    for (let element of childs) {
      element.disabled = false;
    }
  }
  return;
}

let btnResult = document.getElementById("result");
btnResult.addEventListener("click", createRowSecret);

let btnNew = document.getElementById("newPlay");
btnNew.addEventListener("click", initPlay)

function openColorPicker(event) {
  const el = event.target; // Das ist exakt der angeklickte Spielstein
  if (el.disabled) return;
  activeInput = el;
  // Die genauen Koordinaten von GENAU DIESEM EINEN KREIS messen
  const rect = el.getBoundingClientRect();
  const picker = document.getElementById("color-picker");
  // Y-Achse (Oben/Unten): Unterkante des Kreises + Scrollposition + 10px
  picker.style.top = (rect.bottom + window.scrollY + 10) + "px";
  picker.style.left = rect.left + "px";
  // Menü einblenden
  picker.classList.remove("hidden");
}

// Event-Listener für alle Buttons im Pop-up Menü
document.querySelectorAll('.color-btn').forEach(btn => {
  btn.addEventListener('click', (event) => {
    if (!activeInput) return; // Sicherheitshalber abbrechen

    // Welche Farbe hat der Button? (r, g, b etc. oder leer)
    const chosenColor = event.target.getAttribute('data-color');

    if (chosenColor === "") {
      // X-Button geklickt: Feld leeren
      activeInput.value = "";
      activeInput.removeAttribute("value");
    } else {
      // Farbe geklickt: Feld einfärben
      activeInput.value = chosenColor;
      activeInput.setAttribute("value", chosenColor);
    }

    // Menü danach wieder verstecken
    document.getElementById("color-picker").classList.add("hidden");
  });
});

function initPlay() {
  const row = document.getElementById("solution");
  btnResult.textContent = "Lösung anzeigen";
  row.innerHTML = "";
  genColor()
  buildBoard();
  document.getElementById("winner-img").classList.add("hidden");
}

// Prüfen, ob der Browser Service Worker überhaupt unterstützt
/*
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        console.log('Service Worker erfolgreich registriert mit Scope: ', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker Registrierung fehlgeschlagen: ', error);
      });
  });
}
  */



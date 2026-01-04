import document from "document";
import { vibration } from "haptics";

// UI Elements
const timerText = document.getElementById("timer-display");
const btnStart = document.getElementById("btn-start");
const btnReset = document.getElementById("btn-reset");
const btnLap = document.getElementById("btn-lap");
const btnView = document.getElementById("btn-view");
const lapOverlay = document.getElementById("lap-overlay");
const lapList = document.getElementById("lap-list");
const btnClose = document.getElementById("btn-close");

// Variables
let startTime;
let elapsedTime = 0;
let lastLapTime = 0;
let running = false;
let timerID;
let laps = [];

lapList.length = laps.length;

// --- LIST CONFIGURATION (The "Table" Logic) ---
lapList.delegate = {
  getTileInfo: function(index) {
    return {
      type: "my-pool",
      value: laps[index],
      index: index
    };
  },
  configureTile: function(tile, info) {
    if (info.type == "my-pool") {
      const textElem = tile.getElementById("text");
      if (textElem) {
        textElem.text = info.value;
      } else {
        console.log("lapList.delegate: text element NOT FOUND in tile");
      }
    }
  }
};

// Start/Pause
btnStart.onclick = function(evt) {
  vibration.start("bump");
  if (!running) {
    startTime = Date.now() - elapsedTime;
    timerID = setInterval(updateTimer, 10);
    running = true;
    btnStart.style.fill = "fb-red"; 
  } else {
    clearInterval(timerID);
    running = false;
    btnStart.style.fill = "fb-green";
  }
}

// Reset
btnReset.onclick = function(evt) {
  vibration.start("bump");
  if (!running) {
    elapsedTime = 0;
    lastLapTime = 0;
    laps = [];
    updateDisplay(0);
  }
}

// Lap Record
btnLap.onclick = function(evt) {
  vibration.start("bump");
  if (elapsedTime > 0) {
    // Calculate the time spent only in this specific lap
    let lapDelta = elapsedTime - lastLapTime;
    
    // Save the current time as the "previous" time for the next click
    lastLapTime = elapsedTime;

    // Use lapDelta instead of elapsedTime for formatting
    let currentLapTime = formatTime(lapDelta);
    let lapNumber = laps.length + 1;
    
    laps.unshift(`Lap ${lapNumber}: ${currentLapTime}`);
  }
}

// View Laps (Show Table)
btnView.onclick = function(evt) {
  vibration.start("bump");
  
  // 1. Show the overlay FIRST
  lapOverlay.style.display = "inline";

  // 2. Set the length AFTER showing
  setTimeout(() => {
    lapList.length = laps.length;
    // Force a redraw
    lapList.redraw();
  }, 100);
}

// --- HELPERS ---
function updateTimer() {
  elapsedTime = Date.now() - startTime;
  updateDisplay(elapsedTime);
}

function updateDisplay(ms) {
  timerText.text = formatTime(ms);
}

function formatTime(ms) {
  let date = new Date(ms);
  let m = date.getMinutes();
  let s = date.getSeconds();
  let mill = Math.floor(date.getMilliseconds() / 10);
  const zeroPad = (num) => (num < 10 ? "0" + num : num);
  return `${zeroPad(m)}:${zeroPad(s)}.${zeroPad(mill)}`;
}

// Close Table
btnClose.onclick = function(evt) {
  vibration.start("bump");
  lapOverlay.style.display = "none";
}

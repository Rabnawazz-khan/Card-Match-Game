const PAIRS = 12; // number of pairs (default 12 -> 24 cards)
const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const restartBtn = document.getElementById('restart');
const modal = document.getElementById('modal');
const finalStats = document.getElementById('final-stats');
const playAgainBtn = document.getElementById('play-again');

let symbols = [
  '🐶','🐱','🦊','🐼','🐸','🐵','🐯','🦁','🐨','🐷','🐰','🦄',
  '🍎','🍌','🍇','🍉','🍓','🍒','🥝','🍍','🍑','🍋','🥑','🥕',
  '⚽','🏀','🎮','🎲','🎯','🚗','✈️','🚀','🏝️','🏔️','🌈','⭐'
];

// choose the first PAIRS symbols
symbols = symbols.slice(0, PAIRS);

// game state
let deck = [];
let flipped = []; // indexes of currently flipped cards
let matchedCount = 0;
let moves = 0;
let timer = null;
let secondsElapsed = 0;
let started = false;

// utility: format time mm:ss
function formatTime(s){
  const mm = String(Math.floor(s/60)).padStart(2,'0');
  const ss = String(s%60).padStart(2,'0');
  return `${mm}:${ss}`;
}

// shuffle array (Fisher-Yates)
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

// create deck (symbols duplicated and shuffled)
function createDeck(){
  const pairSymbols = symbols.concat(symbols); // duplicate
  deck = shuffle(pairSymbols);
}

// render board
function renderBoard(){
  boardEl.innerHTML = '';
  deck.forEach((sym, idx) => {
    const card = document.createElement('button'); // interactive element
    card.className = 'card';
    card.setAttribute('data-index', idx);
    card.setAttribute('aria-label', 'Hidden card');
    card.setAttribute('aria-pressed', 'false');
    card.tabIndex = 0;

    const inner = document.createElement('div');
    inner.className = 'card-inner';

    const back = document.createElement('div');
    back.className = 'card-face card-back';
    back.innerHTML = '<span class="back-mark">?</span>';

    const front = document.createElement('div');
    front.className = 'card-face card-front';
    front.textContent = sym;

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);

    // click handler
    card.addEventListener('click', onCardClick);
    // keyboard support (Enter/Space)
    card.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        card.click();
      }
    });

    boardEl.appendChild(card);
  });
}

// start timer
function startTimer(){
  if(timer) return;
  timer = setInterval(()=>{
    secondsElapsed++;
    timeEl.textContent = formatTime(secondsElapsed);
  }, 1000);
}

// stop timer
function stopTimer(){
  clearInterval(timer);
  timer = null;
}

// flip card visual
function flipCard(index){
  const el = boardEl.querySelector(`.card[data-index="${index}"]`);
  if(!el) return;
  el.classList.add('flipped');
  el.setAttribute('aria-pressed','true');
}

// unflip
function unflipCard(index){
  const el = boardEl.querySelector(`.card[data-index="${index}"]`);
  if(!el) return;
  el.classList.remove('flipped');
  el.setAttribute('aria-pressed','false');
}

// mark matched
function setMatched(index){
  const el = boardEl.querySelector(`.card[data-index="${index}"]`);
  if(!el) return;
  el.classList.add('matched');
  el.setAttribute('aria-label','Matched card');
}

// handle click
function onCardClick(e){
  const btn = e.currentTarget;
  const idx = Number(btn.dataset.index);

  // prevent clicking matched or already flipped
  if(flipped.includes(idx)) return;
  if(btn.classList.contains('matched')) return;
  if(flipped.length === 2) return; // wait until previous check completes

  if(!started){
    started = true;
    startTimer();
  }

  // flip
  flipped.push(idx);
  flipCard(idx);

  if(flipped.length === 2){
    moves++;
    movesEl.textContent = moves;
    // check match after short delay to allow user to see
    const [a,b] = flipped;
    if(deck[a] === deck[b]){
      // matched
      setTimeout(()=>{
        setMatched(a);
        setMatched(b);
        matchedCount++;
        flipped = [];
        // each match increases matchedCount by 1 pair; win if matchedCount == PAIRS
        if(matchedCount === PAIRS){
          win();
        }
      }, 400);
    } else {
      // not matched -> unflip
      setTimeout(()=>{
        unflipCard(a);
        unflipCard(b);
        flipped = [];
      }, 700);
    }
  }
}

// win handling
function win(){
  stopTimer();
  // show modal
  finalStats.textContent = `You finished in ${moves} moves and ${formatTime(secondsElapsed)}.`;
  modal.setAttribute('aria-hidden','false');
}

// reset/hard restart
function resetGame(){
  stopTimer();
  secondsElapsed = 0;
  timeEl.textContent = formatTime(secondsElapsed);
  moves = 0;
  movesEl.textContent = moves;
  flipped = [];
  matchedCount = 0;
  started = false;
  modal.setAttribute('aria-hidden','true');
  createDeck();
  renderBoard();
}

// attach buttons
restartBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);

// initialize on load
(function init(){
  // ensure enough symbols available
  if(PAIRS > symbols.length){
    console.warn('PAIRS set higher than available unique symbols. Reducing to max available.');
  }
  createDeck();
  renderBoard();
  movesEl.textContent = moves;
  timeEl.textContent = formatTime(secondsElapsed);
})();

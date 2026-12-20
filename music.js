// Music page — adammaj.com style: spines expand to full cover, transform-based scroll
const shelfTrack = document.getElementById('shelfTrack');
const shelfView = document.querySelector('.shelf-view');
const albumBooks = document.querySelectorAll('.album-book');
const albumReviews = document.querySelectorAll('.album-review');
const scrollLeftBtn = document.querySelector('.shelf-scroll-left');
const scrollRightBtn = document.querySelector('.shelf-scroll-right');

let scrollX = 0;
let selectedIndex = 0;
let scrollInterval = null;

// Measure the fixed inner faces, since the outer book width animates.
const spine = shelfTrack.querySelector('.book-spine');
const cover = shelfTrack.querySelector('.book-cover');
let maxScroll = 0;

function applyScroll() {
  scrollX = Math.max(0, Math.min(maxScroll, scrollX));
  shelfTrack.style.transform = `translateX(-${scrollX}px)`;
}

function centerSelected() {
  const gap = parseFloat(getComputedStyle(shelfTrack).columnGap);
  const step = spine.offsetWidth + gap;
  const width = spine.offsetWidth + cover.offsetWidth;
  const viewport = shelfView.clientWidth;
  maxScroll = Math.max(0, step * (albumBooks.length - 1) + width - viewport);
  scrollX = selectedIndex * step + (width - viewport) / 2;
  applyScroll();
}

window.addEventListener('resize', centerSelected);

function showAlbum(albumId) {
  const idx = [...albumBooks].findIndex((b) => b.dataset.album === albumId);
  selectedIndex = Math.max(0, idx);
  albumId = albumBooks[selectedIndex].dataset.album;

  albumBooks.forEach((b) => b.classList.toggle('active', b.dataset.album === albumId));
  albumReviews.forEach((r) => r.classList.toggle('active', r.dataset.album === albumId));

  centerSelected();
  history.replaceState(null, '', `#music-${albumId}`);
}

albumBooks.forEach((book) => {
  book.addEventListener('focus', () => {
    if (book.matches(':focus-visible')) showAlbum(book.dataset.album);
  });
  book.addEventListener('click', (e) => {
    e.preventDefault();
    showAlbum(book.dataset.album);
  });
});

function startScroll(direction) {
  if (scrollInterval) return;
  shelfTrack?.classList.add('scrolling');
  scrollInterval = setInterval(() => {
    scrollX += direction * 4;
    applyScroll();
  }, 16);
}

function stopScroll() {
  clearInterval(scrollInterval);
  scrollInterval = null;
  shelfTrack?.classList.remove('scrolling');
}

scrollLeftBtn.addEventListener('pointerenter', (e) => {
  if (e.pointerType === 'mouse') startScroll(-1);
});
scrollLeftBtn.addEventListener('pointerleave', stopScroll);
scrollRightBtn.addEventListener('pointerenter', (e) => {
  if (e.pointerType === 'mouse') startScroll(1);
});
scrollRightBtn.addEventListener('pointerleave', stopScroll);

function stepAlbum(direction) {
  stopScroll();
  const index = Math.max(0, Math.min(albumBooks.length - 1, selectedIndex + direction));
  showAlbum(albumBooks[index].dataset.album);
}

scrollLeftBtn.addEventListener('click', () => stepAlbum(-1));
scrollRightBtn.addEventListener('click', () => stepAlbum(1));

function readHash() {
  showAlbum(window.location.hash.slice('#music-'.length));
}

window.addEventListener('hashchange', readHash);
readHash();

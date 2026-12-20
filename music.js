const find = selector => document.querySelector(selector);
const sleeves = [...document.querySelectorAll('.sleeve')];
const dialog = find('dialog');
const deck = find('.deck');
const label = find('.vinyl img');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;

// One revolution at 33⅓ RPM. Keep the reflections fixed under the light.
const rotation = label.animate(
  [{ transform: 'rotate(0)' }, { transform: 'rotate(1turn)' }],
  { duration: 1800, iterations: Infinity }
);
rotation.pause();

function toggleMotor() {
  const running = deck.classList.toggle('running');
  find('#motor').setAttribute('aria-pressed', running);
  find('#motor').textContent = running ? 'Stop' : 'Spin';
  find('#arm').setAttribute('aria-label', running ? 'Lift tonearm and stop record' : 'Lower tonearm and spin record');
  if (running) rotation.play();
  else rotation.pause();
}

find('#motor').onclick = find('#arm').onclick = toggleMotor;
find('#speed').onclick = event => {
  const fast = rotation.playbackRate === 1;
  rotation.playbackRate = fast ? 45 * 1.8 / 60 : 1;
  event.currentTarget.textContent = fast ? '45 RPM' : '33⅓ RPM';
  event.currentTarget.setAttribute('aria-label', fast ? '45 RPM, switch to 33⅓' : '33⅓ RPM, switch to 45');
};

function selectAlbum(index, animate = true) {
  selected = (index + sleeves.length) % sleeves.length;
  const sleeve = sleeves[selected];
  const { album, artist, year, rating } = sleeve.dataset;
  const { src, alt } = sleeve.querySelector('img');
  sleeves.forEach(item => item.setAttribute('aria-pressed', item === sleeve));

  label.src = find('.art img').src = find('dialog img').src = src;
  find('#title').textContent = find('#noteTitle').textContent = alt;
  find('#artist').textContent = find('#credit').textContent = artist + ' · ' + year;
  find('#review').textContent = sleeve.querySelector('span').textContent;
  find('#rating').textContent = rating;
  find('#position').textContent = [selected + 1, sleeves.length].map(n => String(n).padStart(2, '0')).join(' / ');
  history.replaceState(null, '', '#music-' + album);

  if (animate && !reducedMotion.matches) {
    const cover = find(dialog.open ? 'dialog img' : '.art img');
    cover.animate([
      { transform: 'translateY(12px) rotate(-5deg)', opacity: .4 },
      { transform: 'none', opacity: 1 }
    ], { duration: 320, easing: 'ease-out' });
  }
}

function openNotes() {
  dialog.showModal();
  dialog.scrollTop = 0;
  if (!reducedMotion.matches) {
    dialog.animate([
      { transform: 'translateY(24px) scale(.95)', opacity: 0 },
      { transform: 'none', opacity: 1 }
    ], { duration: 240, easing: 'ease-out' });
  }
}

for (const button of document.querySelectorAll('.art, .notes, #record')) {
  button.onclick = openNotes;
}
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
};

sleeves.forEach((sleeve, index) => {
  sleeve.onclick = () => index === selected ? openNotes() : selectAlbum(index);
});
for (const button of document.querySelectorAll('[data-step]')) {
  button.onclick = () => selectAlbum(selected + Number(button.dataset.step));
}
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  selectAlbum(selected + (event.key === 'ArrowRight' ? 1 : -1));
  if (sleeves.includes(document.activeElement)) sleeves[selected].focus();
});

function readHash() {
  const index = sleeves.findIndex(item => '#music-' + item.dataset.album === location.hash);
  selectAlbum(Math.max(0, index), false);
}
window.addEventListener('hashchange', readHash);
readHash();

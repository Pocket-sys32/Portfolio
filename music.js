const files = [...document.querySelectorAll('.file')];
const dialog = document.querySelector('dialog');
const all = document.getElementById('all');
const rated = document.getElementById('rated');
let collection = files;
let current;

function filter(ratedOnly) {
  all.setAttribute('aria-pressed', !ratedOnly);
  rated.setAttribute('aria-pressed', ratedOnly);
  collection = files.filter(file => {
    file.hidden = ratedOnly && file.querySelector('.unrated') !== null;
    return !file.hidden;
  });
}

all.onclick = () => filter(false);
rated.onclick = () => filter(true);

function openFile(file) {
  if (file.hidden) filter(false);
  current = file;
  const { album, artist, year } = file.dataset;
  dialog.querySelector('.catalog').textContent = 'Record No. ' + file.querySelector('.tab').textContent;
  dialog.querySelector('img').src = file.querySelector('img').src;
  dialog.querySelector('h2').textContent = file.querySelector('.name').textContent;
  dialog.querySelector('.credit').textContent = artist + ' · ' + year;
  dialog.querySelector('strong').textContent = file.querySelector('.score').textContent;
  dialog.querySelector('p').textContent = file.querySelector('span[hidden]').textContent;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  history.replaceState(null, '', '#music-' + album);
}

function browse(step) {
  const index = collection.indexOf(current);
  openFile(collection[(index + step + collection.length) % collection.length]);
}

files.forEach(file => { file.onclick = () => openFile(file); });
document.getElementById('previous').onclick = () => browse(-1);
document.getElementById('next').onclick = () => browse(1);
dialog.onkeydown = event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'ArrowLeft') browse(-1);
  if (event.key === 'ArrowRight') browse(1);
};
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
};
dialog.onclose = () => {
  if (location.hash.startsWith('#music-')) history.replaceState(null, '', location.pathname + location.search);
};

function readHash() {
  const file = files.find(item => '#music-' + item.dataset.album === location.hash);
  if (file) openFile(file);
  else if (dialog.open) dialog.close();
}
window.addEventListener('hashchange', readHash);
readHash();

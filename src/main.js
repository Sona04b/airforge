import { catalog } from './catalog.js';
import { createScene } from './scene.js';
import { loadModel } from './loaders.js';

const $ = (id) => document.getElementById(id);
const view = createScene($('stage'));
let request = 0;

function fill(select, names) {
  select.replaceChildren(...names.map((n) => new Option(n)));
}

async function showSelected() {
  const mine = ++request;
  const item = catalog[$('domain').value].find((m) => m.name === $('model').value);
  $('info').textContent = item.info;
  $('status').textContent = 'Loading...';
  try {
    const model = await loadModel(item.file);
    if (mine !== request) return;
    view.show(model);
    $('status').textContent = '';
  } catch (error) {
    console.error(error);
    if (mine !== request) return;
    view.holder.clear();
    $('status').textContent = 'Could not load ' + item.file;
  }
}

function changeDomain() {
  fill($('model'), catalog[$('domain').value].map((m) => m.name));
  showSelected();
}

fill($('domain'), Object.keys(catalog));
$('domain').onchange = changeDomain;
$('model').onchange = showSelected;
$('reset').onclick = () => view.reset();
changeDomain();
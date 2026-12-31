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


import { startHands } from './hands.js';

let onHands = () => {};

$('camera').onclick = async () => {
  $('camera').disabled = true;
  $('status').textContent = 'Starting camera...';
  try {
    await startHands($('video'), $('overlay'), (hands) => onHands(hands));
    $('status').textContent = 'Camera on';
  } catch (error) {
    console.error(error);
    $('status').textContent = 'Camera failed: ' + error.message;
    $('camera').disabled = false;
  }
};

import { GestureController } from './gestures.js';

const gestures = new GestureController();
onHands = (hands) => {
  const { dx, dy, zoom } = gestures.update(hands);
  view.holder.rotation.y += dx * 6;
  view.holder.rotation.x += dy * 6;
  const scale = view.holder.scale.x * zoom;
  view.holder.scale.setScalar(Math.min(4, Math.max(0.3, scale)));
};
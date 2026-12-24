const viewer = document.querySelector('#viewer');
const rotateButton = document.querySelector('#rotate');
const pointInfo = document.querySelector('#point-info');
const progressFill = document.querySelector('#progress-fill');
const loading = document.querySelector('.loading');

const points = {
  showcase: { title: 'Витрина', text: 'Демонстрация доступных товаров.' },
  panel: { title: 'Панель управления', text: 'Выбор и оплата товара.' },
  pickup: { title: 'Отделение выдачи', text: 'Получение покупки.' }
};
const views = {
  front: '0deg 75deg 3.2m',
  side: '90deg 75deg 3.2m',
  top: '0deg 10deg 3.2m'
};
let rotating = true;

function setRotation(enabled) {
  rotating = enabled;
  viewer.autoRotate = enabled;
  rotateButton.classList.toggle('active', enabled);
  rotateButton.textContent = `Автовращение: ${enabled ? 'вкл.' : 'выкл.'}`;
  rotateButton.setAttribute('aria-pressed', String(enabled));
}

rotateButton.addEventListener('click', () => setRotation(!rotating));
document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => {
    setRotation(false);
    viewer.cameraOrbit = views[button.dataset.view];
  });
});
document.querySelector('#reset').addEventListener('click', () => {
  viewer.cameraOrbit = '0deg 75deg 3.2m';
  viewer.cameraTarget = 'auto auto auto';
  viewer.fieldOfView = 'auto';
  setRotation(true);
  pointInfo.textContent = 'Нажмите на точку модели или выберите элемент из списка.';
});

function showPoint(key) {
  const item = points[key];
  if (!item) return;
  setRotation(false);
  pointInfo.textContent = `${item.title}: ${item.text}`;
}
document.querySelectorAll('[data-point]').forEach(button => {
  button.addEventListener('click', () => showPoint(button.dataset.point));
});
document.querySelectorAll('.hotspot').forEach(button => {
  button.addEventListener('click', () => showPoint(button.slot.replace('hotspot-', '')));
});

viewer.addEventListener('progress', event => {
  const progress = event.detail.totalProgress;
  progressFill.style.width = `${Math.round(progress * 100)}%`;
  if (progress >= 1) loading.hidden = true;
});
viewer.addEventListener('load', () => {
  loading.hidden = true;
  placeHotspots();
});
viewer.addEventListener('error', () => {
  loading.hidden = true;
  pointInfo.textContent = 'Не удалось загрузить object.glb. Проверьте наличие файла в папке models.';
});

// Координаты информационных точек рассчитываются по фактическим габаритам GLB.
// Предполагается, что лицевая сторона модели направлена вдоль +Z.
function placeHotspots() {
  const dimensions = viewer.getDimensions();
  const center = viewer.getBoundingBoxCenter();
  const frontZ = center.z + dimensions.z / 2 + 0.012;
  const positions = {
    showcase: [center.x - dimensions.x * 0.13, center.y + dimensions.y * 0.19, frontZ],
    panel: [center.x + dimensions.x * 0.34, center.y + dimensions.y * 0.04, frontZ],
    pickup: [center.x, center.y - dimensions.y * 0.37, frontZ]
  };
  Object.entries(positions).forEach(([key, coords]) => {
    const hotspot = viewer.querySelector(`[slot="hotspot-${key}"]`);
    if (hotspot) hotspot.dataset.position = coords.map(n => `${n}m`).join(' ');
  });
}

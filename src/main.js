import './style.css';

const packages = [
  { days: 7, prices: [24999, 27500, 28999, 31500] },
  { days: 10, prices: [31999, 34999, 35999, 39990] },
  { days: 14, prices: [40000, 44999, 43000, 48499] },
  { days: 21, prices: [53999, 58999, 57999, 63999] },
  { days: 28, prices: [73000, 83000, 81999, 90000] },
  { days: 40, prices: [106000, 124000, 123000, 135500] },
];
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const whatsapp = message => `https://wa.me/919947013023?text=${encodeURIComponent(message)}`;
const durationOptions = document.querySelector('#duration-options');
for (const { days } of packages) {
  const label = document.createElement('label');
  label.innerHTML = `<input type="radio" name="duration" value="${days}" ${days === 14 ? 'checked' : ''} /><span><strong>${days}</strong> days</span>`;
  durationOptions.append(label);
}

function selectedPackage() {
  const days = Number(document.querySelector('input[name="duration"]:checked').value);
  return packages.find(item => item.days === days);
}

function updatePackage() {
  const selected = selectedPackage();
  const roomIndex = Number(document.querySelector('input[name="room"]:checked').value);
  const ac = document.querySelector('#air-conditioning').checked;
  const room = `${roomIndex === 0 ? '1' : '2'} BHK`;
  const cooling = ac ? 'AC' : 'Non-AC';
  const price = currency.format(selected.prices[roomIndex + Number(ac)]);
  document.querySelector('#selected-days').textContent = selected.days;
  document.querySelector('#selected-room').textContent = `${room} · ${cooling} accommodation`;
  document.querySelector('#package-price').textContent = price;
  document.querySelector('#package-enquiry').href = whatsapp(`Hello Ayshu'z, I am interested in the ${selected.days}-day postnatal package with ${room}, ${cooling} accommodation (published rate ${price}). Please confirm current pricing, inclusions, and availability.`);
  document.querySelector('#enquiry-interest').value = `a ${selected.days}-day postnatal stay`;
}
document.querySelectorAll('.package-picker input').forEach(input => input.addEventListener('change', updatePackage));
updatePackage();

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const posterDialog = document.querySelector('#poster-dialog');
function openPoster(name, title) {
  const image = document.querySelector('#poster-image');
  image.src = `/images/${name}.webp`;
  image.alt = `${title}: original Ayshu'z poster with services and published details`;
  document.querySelector('#poster-title').textContent = title;
  posterDialog.querySelector('a').href = whatsapp(`Hello Ayshu'z, I'd like more information about ${title.toLowerCase()}.`);
  posterDialog.showModal();
}
document.querySelector('#package-details').addEventListener('click', () => {
  const { days } = selectedPackage();
  openPoster(`package-${days}`, `${days}-day postnatal wellness package`);
});
document.querySelectorAll('.poster-button').forEach(button => button.addEventListener('click', () => openPoster(button.dataset.poster, button.dataset.title)));
document.querySelector('#privacy-button').addEventListener('click', () => document.querySelector('#privacy-dialog').showModal());
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
});

document.querySelector('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.querySelector('#enquiry-name').value.trim();
  const interest = document.querySelector('#enquiry-interest').value;
  const greeting = name ? `Hello Ayshu'z, my name is ${name}.` : `Hello Ayshu'z.`;
  window.location.assign(whatsapp(`${greeting} I'd like to know more about ${interest}. Please share current details and availability.`));
});
document.querySelector('#year').textContent = new Date().getFullYear();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }
}, { threshold: 0.08 });
if (!motionPreference.matches) {
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('will-reveal');
    observer.observe(element);
  });
}
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) {
    observer.disconnect();
    document.querySelectorAll('.will-reveal').forEach(element => element.classList.add('revealed'));
  }
});
const finePointer = window.matchMedia('(pointer: fine)');
document.querySelectorAll('.tilt-surface').forEach(surface => {
  surface.addEventListener('pointermove', event => {
    if (motionPreference.matches || !finePointer.matches) return;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    surface.style.setProperty('--tilt-x', `${-y * 5}deg`);
    surface.style.setProperty('--tilt-y', `${x * 5}deg`);
  });
  surface.addEventListener('pointerleave', () => {
    surface.style.setProperty('--tilt-x', '0deg');
    surface.style.setProperty('--tilt-y', '0deg');
  });
});

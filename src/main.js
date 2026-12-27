import './style.css';
import { packages, currency } from './packages.js';
const whatsapp = message => `https://wa.me/919947013023?text=${encodeURIComponent(message)}`;
const enquiryInterest = document.querySelector('#enquiry-interest');
let enquiryInterestEdited = false;
enquiryInterest.addEventListener('change', () => { enquiryInterestEdited = true; });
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

function selectedStay() {
  const selected = selectedPackage();
  const roomIndex = Number(document.querySelector('input[name="room"]:checked').value);
  const ac = document.querySelector('#air-conditioning').checked;
  const room = `${roomIndex === 0 ? '1' : '2'} BHK`;
  const cooling = ac ? 'AC' : 'Non-AC';
  const price = currency.format(selected.prices[roomIndex + Number(ac)]);
  return { days: selected.days, room, cooling, price };
}

function updatePackage() {
  const { days, room, cooling, price } = selectedStay();
  document.querySelector('#selected-days').textContent = days;
  document.querySelector('#selected-room').textContent = `${room} · ${cooling} accommodation`;
  document.querySelector('#package-price').textContent = price;
  document.querySelector('#selection-feedback').textContent = `${days} days · ${room} · ${cooling} · ${price}`;
  document.querySelector('#package-enquiry').href = whatsapp(`Hello Ayshu'z, I am interested in the ${days}-day postnatal package with ${room}, ${cooling} accommodation (published rate ${price}). Please confirm current pricing, inclusions, and availability.`);
  if (!enquiryInterestEdited) enquiryInterest.value = `a ${days}-day postnatal stay`;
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
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeMenu();
});
window.matchMedia('(min-width: 801px)').addEventListener('change', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const posterDialog = document.querySelector('#poster-dialog');
const posterImage = document.querySelector('#poster-image');
const posterStatus = document.querySelector('#poster-status');
posterImage.addEventListener('load', () => { posterStatus.textContent = ''; });
posterImage.addEventListener('error', () => {
  posterStatus.textContent = 'The poster could not be loaded. Try the full-size link above, or contact our team for the schedule.';
});
function openPoster(name, title) {
  const source = `/images/${name}.webp`;
  posterStatus.textContent = 'Loading poster…';
  posterImage.src = source;
  posterImage.alt = `${title}: original Ayshu'z poster with services and published details`;
  document.querySelector('#poster-original').href = source;
  document.querySelector('#poster-title').textContent = title;
  if (name.startsWith('package-')) {
    const { days, room, cooling, price } = selectedStay();
    document.querySelector('#poster-summary').textContent = `${days}-day stay · ${room} · ${cooling} · ${price} published package rate. Includes scheduled mother care, baby bath and massage, meals for mother and bystander, patient medicines, and laundry.`;
    document.querySelector('#poster-enquiry').href = document.querySelector('#package-enquiry').href;
  } else {
    document.querySelector('#poster-summary').textContent = name === 'wellness'
      ? 'One-day rejuvenation: ₹1,500 published rate. Head, face, foot and full-body oil massage, steam bath, Kizhi, and doctor consultation.'
      : 'Outpatient postnatal care: visit for care and return home without residential admission. Contact our team for pricing, suitability, and appointments.';
    document.querySelector('#poster-enquiry').href = whatsapp(`Hello Ayshu'z, I'd like more information about ${title.toLowerCase()}.`);
  }
  posterDialog.showModal();
  posterDialog.scrollTop = 0;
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
  const interest = enquiryInterest.value;
  const { days, room, cooling, price } = selectedStay();
  const stayDetails = interest === `a ${days}-day postnatal stay`
    ? ` My preferred room is ${room}, ${cooling} (published rate ${price}).`
    : '';
  const greeting = name ? `Hello Ayshu'z, my name is ${name}.` : `Hello Ayshu'z.`;
  window.location.assign(whatsapp(`${greeting} I'd like to know more about ${interest}.${stayDetails} Please share current details and availability.`));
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

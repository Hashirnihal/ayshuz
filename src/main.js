import './style.css';
import { packages, currency } from './packages.js';
import { schedules } from './schedules.js';
const whatsapp = message => `https://wa.me/919947013023?text=${encodeURIComponent(message)}`;
const enquiryInterest = document.querySelector('#enquiry-interest');
let enquiryInterestEdited = false;
enquiryInterest.addEventListener('change', () => {
  enquiryInterestEdited = true;
  updateEnquiryReview();
});
const durationOptions = document.querySelector('#duration-options');
for (const { days } of packages) {
  const label = document.createElement('label');
  label.innerHTML = `<input type="radio" name="duration" value="${days}" ${days === 14 ? 'checked' : ''} /><span><span><strong>${days}</strong> days</span><span class="duration-price"></span></span>`;
  durationOptions.append(label);
}

const sharedParams = new URLSearchParams(window.location.search);
if (['stay', 'room', 'ac'].some(key => sharedParams.has(key))) {
  const valid = ['stay', 'room', 'ac'].every(key => sharedParams.getAll(key).length === 1)
    && packages.some(item => String(item.days) === sharedParams.get('stay'))
    && ['1', '2'].includes(sharedParams.get('room'))
    && ['0', '1'].includes(sharedParams.get('ac'));
  const notice = document.querySelector('#shared-stay-notice');
  notice.hidden = false;
  if (valid) {
    document.querySelector(`input[name="duration"][value="${sharedParams.get('stay')}"]`).checked = true;
    document.querySelector(`input[name="room"][value="${sharedParams.get('room') === '1' ? '0' : '2'}"]`).checked = true;
    document.querySelector('#air-conditioning').checked = sharedParams.get('ac') === '1';
    notice.textContent = 'A shared choice, ready to explore. You can change any preference below.';
  } else {
    notice.textContent = 'This shared package link is incomplete or unavailable. Showing the default 14-day, 1 BHK, Non-AC choice instead. Choose your preferences below.';
  }
}

function selectedPackage() {
  const days = Number(document.querySelector('input[name="duration"]:checked').value);
  return packages.find(item => item.days === days);
}

function selectedStay(selected = selectedPackage()) {
  const roomIndex = Number(document.querySelector('input[name="room"]:checked').value);
  const ac = document.querySelector('#air-conditioning').checked;
  const room = `${roomIndex === 0 ? '1' : '2'} BHK`;
  const cooling = ac ? 'AC' : 'Non-AC';
  const price = currency.format(selected.prices[roomIndex + Number(ac)]);
  return { days: selected.days, room, cooling, price };
}

function enquiryStay() {
  const selected = packages.find(item => enquiryInterest.value === `a ${item.days}-day postnatal stay`);
  return selected ? selectedStay(selected) : null;
}

function updateQuickContact(href) {
  document.querySelector('#quick-whatsapp').href = href;
  document.querySelector('.whatsapp-float').href = href;
}

function updateEnquiryReview() {
  const stay = enquiryStay();
  const serviceNotes = {
    'outpatient postnatal care': 'Outpatient postnatal care. Ask our team about pricing, suitability, and appointments.',
    'the one-day rejuvenation package': 'One-day rejuvenation · ₹1,500 published package rate. Confirm current details with our team.',
    'visiting the centre': 'A visit to the centre. Ask our team to arrange a suitable time.',
  };
  document.querySelector('#enquiry-selection').textContent = stay
    ? `${stay.days}-day stay · ${stay.room} · ${stay.cooling} · ${stay.price} published package total. Confirm current pricing and availability.`
    : serviceNotes[enquiryInterest.value];
  document.querySelector('#edit-accommodation').hidden = !stay;
  const details = stay ? ` My preferred room is ${stay.room}, ${stay.cooling} (published rate ${stay.price}).` : '';
  const href = whatsapp(`Hello Ayshu'z, I'd like to know more about ${enquiryInterest.value}.${details} Please share current details and availability.`);
  updateQuickContact(href);
}

function updatePackage() {
  const { days, room, cooling, price } = selectedStay();
  document.querySelector('#selected-days').textContent = days;
  document.querySelector('#selected-room').textContent = `${room} · ${cooling} accommodation`;
  document.querySelector('#package-price').textContent = price;
  document.querySelector('#package-highlights').textContent = `In this ${days}-day schedule: ${schedules[days].highlight} All care is subject to assessment.`;
  document.querySelector('#selection-feedback').textContent = `${days} days · ${room} · ${cooling} · ${price}`;
  document.querySelector('#package-enquiry').href = whatsapp(`Hello Ayshu'z, I am interested in the ${days}-day postnatal package with ${room}, ${cooling} accommodation (published rate ${price}). Please confirm current pricing, inclusions, and availability.`);
  document.querySelector('#duration-price-context').textContent = `Published totals for ${room} · ${cooling}. Not nightly rates.`;
  durationOptions.querySelectorAll('.duration-price').forEach((element, index) => {
    element.textContent = selectedStay(packages[index]).price;
  });
  const link = new URL(window.location.pathname, window.location.origin);
  link.search = new URLSearchParams({ stay: days, room: room.startsWith('1') ? '1' : '2', ac: cooling === 'AC' ? '1' : '0' });
  link.hash = 'packages';
  document.querySelector('#stay-link').value = link.href;
  document.querySelector('#share-status').textContent = '';
  if (!enquiryInterestEdited) enquiryInterest.value = `a ${days}-day postnatal stay`;
  updateEnquiryReview();
  updateQuickContact(document.querySelector('#package-enquiry').href);
}
document.querySelectorAll('.package-picker input').forEach(input => input.addEventListener('change', updatePackage));
updatePackage();

document.querySelector('#copy-stay').addEventListener('click', async () => {
  const input = document.querySelector('#stay-link');
  const link = input.value;
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(link);
    status.textContent = input.value === link
      ? 'Package link copied. Share it with someone planning your stay.'
      : 'Your choice changed while copying. Copy the updated link again.';
  } catch {
    input.focus();
    input.select();
    status.textContent = 'Automatic copying is unavailable. Select and copy the package link above.';
  }
});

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
  const schedule = document.querySelector('#poster-schedule');
  schedule.replaceChildren();
  if (name.startsWith('package-')) {
    const { days, room, cooling, price } = selectedStay();
    document.querySelector('#poster-summary').textContent = `${days}-day stay · ${room} · ${cooling} · ${price} published package rate. Includes scheduled mother care, baby bath and massage, meals for mother and bystander, patient medicines, and laundry.`;
    document.querySelector('#poster-enquiry').href = document.querySelector('#package-enquiry').href;
    schedule.append(document.querySelector(`#schedule-${days} .schedule-groups`).cloneNode(true));
    enquiryInterest.value = `a ${days}-day postnatal stay`;
  } else {
    document.querySelector('#poster-summary').textContent = name === 'wellness'
      ? 'One-day rejuvenation: ₹1,500 published rate. Head, face, foot and full-body oil massage, steam bath, Kizhi, and doctor consultation.'
      : 'Outpatient postnatal care: visit for care and return home without residential admission. Contact our team for pricing, suitability, and appointments.';
    document.querySelector('#poster-enquiry').href = whatsapp(`Hello Ayshu'z, I'd like more information about ${title.toLowerCase()}.`);
    const note = document.createElement('p');
    note.textContent = name === 'wellness'
      ? 'Male therapists for men and female therapists for women are listed for this package. Confirm availability and clinical suitability before arranging a visit.'
      : 'Care for mothers and babies, including Ayurvedic care under a doctor’s supervision. Please ask for the individual treatment plan, appointment times and prices.';
    schedule.append(note);
    enquiryInterest.value = name === 'wellness' ? 'the one-day rejuvenation package' : 'outpatient postnatal care';
  }
  enquiryInterestEdited = true;
  updateEnquiryReview();
  document.querySelector('.poster-artwork').open = false;
  posterDialog.showModal();
  document.querySelector('.poster-content').scrollTop = 0;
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
  const stay = enquiryStay();
  const stayDetails = stay
    ? ` My preferred room is ${stay.room}, ${stay.cooling} (published rate ${stay.price}).`
    : '';
  const greeting = name ? `Hello Ayshu'z, my name is ${name}.` : `Hello Ayshu'z.`;
  window.location.assign(whatsapp(`${greeting} I'd like to know more about ${interest}.${stayDetails} Please share current details and availability.`));
});
document.querySelector('#year').textContent = new Date().getFullYear();

const contactObserver = new IntersectionObserver(entries => {
  document.body.classList.toggle('form-in-view', entries[0].isIntersecting);
}, { rootMargin: '-90px 0px -84px 0px' });
contactObserver.observe(document.querySelector('#enquiry-form'));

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

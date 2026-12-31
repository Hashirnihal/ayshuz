import './style.css';
import { packages, currency } from './packages.js';
import { schedules } from './schedules.js';
const isMalayalam = document.documentElement.lang === 'ml';
const text = (english, malayalam) => isMalayalam ? malayalam : english;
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
  label.innerHTML = `<input type="radio" name="duration" value="${days}" ${days === 14 ? 'checked' : ''} /><span><span><strong>${days}</strong> ${text('days', 'ദിവസം')}</span><span class="duration-price"></span></span>`;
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
    notice.textContent = text('A shared choice, ready to explore. You can change any preference below.', 'നിങ്ങളുടെ തിരഞ്ഞെടുപ്പ് തയ്യാറാണ്. താഴെ വിവരങ്ങൾ മാറ്റാം.');
  } else {
    notice.textContent = text('This shared package link is incomplete or unavailable. Showing the default 14-day, 1 BHK, Non-AC choice instead. Choose your preferences below.', 'ഈ പാക്കേജ് ലിങ്ക് അപൂർണ്ണമാണ്. 14 ദിവസം, 1 BHK, Non-AC ആണ് ഇപ്പോൾ കാണിക്കുന്നത്. താഴെ തിരഞ്ഞെടുപ്പ് മാറ്റാം.');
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
    'outpatient postnatal care': text('Outpatient postnatal care. Ask our team about pricing, suitability, and appointments.', 'ഔട്ട്പേഷ്യന്റ് പ്രസവാനന്തര പരിചരണം. ചികിത്സാ പദ്ധതി, സമയം, നിരക്ക് എന്നിവ അറിയാൻ ബന്ധപ്പെടുക.'),
    'the one-day rejuvenation package': text('One-day rejuvenation · ₹1,500 published package rate. Confirm current details with our team.', 'ഒരു ദിവസത്തെ വെൽനെസ് പാക്കേജ് — ₹1,500. അപ്പോയിന്റ്മെന്റും അനുയോജ്യതയും മുൻകൂട്ടി ഉറപ്പാക്കുക.'),
    'visiting the centre': text('A visit to the centre. Ask our team to arrange a suitable time.', 'കേന്ദ്രം നേരിട്ട് സന്ദർശിക്കാനും ചോദിക്കാം.'),
  };
  document.querySelector('#enquiry-selection').textContent = stay
    ? text(`${stay.days}-day stay · ${stay.room} · ${stay.cooling} · ${stay.price} published package total. Confirm current pricing and availability.`, `${stay.days} ദിവസം · ${stay.room} · ${stay.cooling} · ${stay.price}. ബുക്കിങ്ങിന് മുമ്പ് നിലവിലെ നിരക്കും ലഭ്യതയും ഉറപ്പാക്കുക.`)
    : serviceNotes[enquiryInterest.value];
  document.querySelector('#edit-accommodation').hidden = !stay;
  const details = stay ? ` My preferred room is ${stay.room}, ${stay.cooling} (published rate ${stay.price}).` : '';
  const href = whatsapp(`Hello Ayshu'z, I'd like to know more about ${enquiryInterest.value}.${details} Please share current details and availability.`);
  updateQuickContact(href);
}

function updatePackage() {
  const { days, room, cooling, price } = selectedStay();
  document.querySelector('#selected-days').textContent = days;
  document.querySelector('#selected-room').textContent = text(`${room} · ${cooling} accommodation`, `${room} · ${cooling} മുറി`);
  document.querySelector('#package-price').textContent = price;
  document.querySelector('#package-highlights').textContent = text(
    `In this ${days}-day schedule: ${schedules[days].highlight} All care is subject to assessment.`,
    `${days} ദിവസത്തെ പട്ടികയിൽ: ${schedules[days].highlightMl} എല്ലാ പരിചരണവും ആരോഗ്യപരിശോധനയ്ക്ക് വിധേയമാണ്.`,
  );
  document.querySelector('#selection-feedback').textContent = `${days} ${text('days', 'ദിവസം')} · ${room} · ${cooling} · ${price}`;
  document.querySelector('#package-enquiry').href = whatsapp(`Hello Ayshu'z, I am interested in the ${days}-day postnatal package with ${room}, ${cooling} accommodation (published rate ${price}). Please confirm current pricing, inclusions, and availability.`);
  document.querySelector('#duration-price-context').textContent = text(`Published totals for ${room} · ${cooling}. Not nightly rates.`, `${room} · ${cooling} — മുഴുവൻ താമസത്തിനുള്ള പാക്കേജ് തുക.`);
  durationOptions.querySelectorAll('.duration-price').forEach((element, index) => {
    element.textContent = selectedStay(packages[index]).price;
  });
  const link = new URL(window.location.pathname, window.location.origin);
  link.search = new URLSearchParams({ stay: days, room: room.startsWith('1') ? '1' : '2', ac: cooling === 'AC' ? '1' : '0' });
  link.hash = 'packages';
  document.querySelector('#stay-link').value = link.href;
  const alternate = new URL(isMalayalam ? '/' : '/ml.html', window.location.origin);
  alternate.search = link.search;
  alternate.hash = window.location.hash;
  document.querySelector('.language-switch a').href = alternate.href;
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
      ? text('Package link copied. Share it with someone planning your stay.', 'പാക്കേജ് ലിങ്ക് പകർത്തി. കുടുംബവുമായി പങ്കിടാം.')
      : text('Your choice changed while copying. Copy the updated link again.', 'തിരഞ്ഞെടുപ്പ് മാറി. പുതിയ ലിങ്ക് വീണ്ടും പകർത്തൂ.');
  } catch {
    input.focus();
    input.select();
    status.textContent = text('Automatic copying is unavailable. Select and copy the package link above.', 'സ്വയം പകർത്താനാകുന്നില്ല. മുകളിലെ പാക്കേജ് ലിങ്ക് തിരഞ്ഞെടുത്ത് പകർത്തൂ.');
  }
});

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', text('Open navigation', 'മെനു തുറക്കൂ'));
  navigation.classList.remove('is-open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? text('Close navigation', 'മെനു അടയ്ക്കൂ') : text('Open navigation', 'മെനു തുറക്കൂ'));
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
  posterStatus.textContent = text('The poster could not be loaded. Try the full-size link above, or contact our team for the schedule.', 'പോസ്റ്റർ ലോഡ് ചെയ്യാനായില്ല. മുകളിലെ ലിങ്ക് ഉപയോഗിക്കുകയോ പട്ടികയ്ക്കായി ഞങ്ങളുമായി ബന്ധപ്പെടുകയോ ചെയ്യൂ.');
});
function openPoster(name, title) {
  const source = `/images/${name}.webp`;
  posterStatus.textContent = text('Loading poster…', 'പോസ്റ്റർ ലോഡ് ചെയ്യുന്നു…');
  posterImage.src = source;
  const displayTitle = text(title, name.startsWith('package-') ? `${selectedPackage().days} ദിവസത്തെ പ്രസവാനന്തര പാക്കേജ്` : name === 'wellness' ? 'ഒരു ദിവസത്തെ വെൽനെസ് പാക്കേജ്' : 'ഔട്ട്പേഷ്യന്റ് പ്രസവാനന്തര പരിചരണം');
  posterImage.alt = text(`${title}: Ayshu'z package poster with services and published details`, `${displayTitle}: സേവനങ്ങളും നിരക്കുകളും നൽകിയ Ayshu’z പോസ്റ്റർ`);
  document.querySelector('#poster-original').href = source;
  document.querySelector('#poster-title').textContent = displayTitle;
  const schedule = document.querySelector('#poster-schedule');
  schedule.replaceChildren();
  if (name.startsWith('package-')) {
    const { days, room, cooling, price } = selectedStay();
    document.querySelector('#poster-summary').textContent = text(`${days}-day stay · ${room} · ${cooling} · ${price} published package rate. Includes scheduled mother care, baby bath and massage, meals for mother and bystander, patient medicines, and laundry.`, `${days} ദിവസം · ${room} · ${cooling} · ${price} പ്രസിദ്ധീകരിച്ച പാക്കേജ് തുക. അമ്മയ്ക്കുള്ള പരിചരണം, കുഞ്ഞിന്റെ കുളിയും മസാജും, അമ്മയ്ക്കും കൂടെ നിൽക്കുന്ന വ്യക്തിക്കും ഭക്ഷണം, രോഗിക്കുള്ള മരുന്നുകൾ, വസ്ത്രം അലക്കൽ എന്നിവ ഉൾപ്പെടുന്നു.`);
    document.querySelector('#poster-enquiry').href = document.querySelector('#package-enquiry').href;
    schedule.append(document.querySelector(`#schedule-${days} .schedule-groups`).cloneNode(true));
    enquiryInterest.value = `a ${days}-day postnatal stay`;
  } else {
    document.querySelector('#poster-summary').textContent = name === 'wellness'
      ? text('One-day rejuvenation: ₹1,500 published rate. Head, face, foot and full-body oil massage, steam bath, Kizhi, and doctor consultation.', 'ഒരു ദിവസത്തെ വെൽനെസ് പാക്കേജ് — ₹1,500. തല, മുഖം, പാദം, ശരീരം എന്നിവയ്ക്കുള്ള ഓയിൽ മസാജ്, സ്റ്റീം ബാത്ത്, കിഴി, ഡോക്ടറുടെ കൺസൾട്ടേഷൻ എന്നിവ ഉൾപ്പെടുന്നു.')
      : text('Outpatient postnatal care: visit for care and return home without residential admission. Contact our team for pricing, suitability, and appointments.', 'ഔട്ട്പേഷ്യന്റ് പ്രസവാനന്തര പരിചരണം: അഡ്മിഷൻ ഇല്ലാതെ കേന്ദ്രത്തിൽ വന്ന് പരിചരണം നേടി മടങ്ങാം. നിരക്ക്, അനുയോജ്യത, സമയം എന്നിവ അറിയാൻ ബന്ധപ്പെടുക.');
    document.querySelector('#poster-enquiry').href = whatsapp(`Hello Ayshu'z, I'd like more information about ${title.toLowerCase()}.`);
    const note = document.createElement('p');
    note.textContent = name === 'wellness'
      ? text('Male therapists for men and female therapists for women are listed for this package. Confirm availability and clinical suitability before arranging a visit.', 'ഈ പാക്കേജിൽ പുരുഷന്മാർക്ക് പുരുഷ തെറാപ്പിസ്റ്റും സ്ത്രീകൾക്ക് വനിതാ തെറാപ്പിസ്റ്റും ലഭ്യമെന്നാണ് നൽകിയിരിക്കുന്നത്. അപ്പോയിന്റ്മെന്റും അനുയോജ്യതയും മുൻകൂട്ടി ഉറപ്പാക്കുക.')
      : text('Care for mothers and babies, including Ayurvedic care under a doctor’s supervision. Please ask for the individual treatment plan, appointment times and prices.', 'അമ്മയ്ക്കും കുഞ്ഞിനുമുള്ള പരിചരണവും ഡോക്ടറുടെ മേൽനോട്ടത്തിലുള്ള ആയുർവേദ പരിചരണവും ഉൾപ്പെടുന്നു. ചികിത്സാ പദ്ധതി, സമയം, നിരക്ക് എന്നിവ അറിയാൻ ബന്ധപ്പെടുക.');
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

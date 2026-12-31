const daily = [
  'Full-body massage', 'Vethu Kuli', 'Head massage', 'Face massage',
  'Foot massage', 'Anjanam', 'Herbal hair shampoo', 'Abdominal bandage',
  'Dhoomapanam', 'Rasanadhi Churnam', 'Face pack', 'Stretch mark treatment',
];

const malayalamNames = {
  'Full-body massage': 'ശരീരം മുഴുവനായുള്ള മസാജ്',
  'Vethu Kuli': 'വേതുകുളി',
  'Head massage': 'തല മസാജ്',
  'Face massage': 'മുഖം മസാജ്',
  'Foot massage': 'പാദ മസാജ്',
  'Anjanam': 'അഞ്ജനം',
  'Herbal hair shampoo': 'ഹെർബൽ ഹെയർ ഷാംപൂ',
  'Abdominal bandage': 'വയറിന് ബാൻഡേജ്',
  'Dhoomapanam': 'ധൂമപാനം',
  'Rasanadhi Churnam': 'രാസ്നാദി ചൂർണം',
  'Face pack': 'ഫേസ് പാക്ക്',
  'Stretch mark treatment': 'സ്ട്രെച്ച് മാർക്ക് പരിചരണം',
  'Hair growth pack': 'മുടി വളർച്ചയ്ക്കുള്ള പാക്ക്',
  'Shirodhara': 'ശിരോധാര',
  'Counselling': 'കൗൺസലിങ്',
  'Yoni Doopana': 'യോനി ധൂപനം',
  'Kizhi': 'കിഴി',
  'Steam bath': 'സ്റ്റീം ബാത്ത്',
  'Protein treatment for hair': 'മുടിക്കുള്ള പ്രോട്ടീൻ പരിചരണം',
  'Body pack': 'ബോഡി പാക്ക്',
  'Njavara Kizhi': 'ഞവരക്കിഴി',
  'Foot bath': 'പാദ സ്നാനം',
};

// Frequencies transcribed from the centre's six package posters, not clinical recommendations.
export const schedules = {
  7: {
    occasional: [['Hair growth pack', 1], ['Shirodhara', 1], ['Counselling', 1]],
    advised: [['Yoni Doopana', 1]],
    highlight: '1 counselling session, 1 hair growth pack and 1 Shirodhara session.',
    highlightMl: '1 തവണ കൗൺസലിങ്, 1 തവണ മുടി വളർച്ചയ്ക്കുള്ള പാക്ക്, 1 തവണ ശിരോധാര.',
  },
  10: {
    occasional: [['Hair growth pack', 1], ['Shirodhara', 1], ['Kizhi', 1], ['Steam bath', 1], ['Counselling', 2]],
    advised: [['Yoni Doopana', 2]],
    highlight: '2 counselling sessions, plus 1 Kizhi and 1 steam bath; these are not listed in the 7-day schedule.',
    highlightMl: '2 തവണ കൗൺസലിങ്, കൂടാതെ 1 തവണ കിഴിയും 1 തവണ സ്റ്റീം ബാത്തും; ഇവ 7 ദിവസത്തെ പട്ടികയിൽ ഉൾപ്പെടുത്തിയിട്ടില്ല.',
  },
  14: {
    occasional: [['Hair growth pack', 1], ['Protein treatment for hair', 1], ['Body pack', 1], ['Shirodhara', 2], ['Njavara Kizhi', 1], ['Steam bath', 2], ['Foot bath', 1], ['Counselling', 3]],
    advised: [['Kizhi', 4], ['Yoni Doopana', 3]],
    highlight: '3 counselling sessions, 2 Shirodhara sessions, and hair protein treatment, body pack, Njavara Kizhi and foot bath.',
    highlightMl: '3 തവണ കൗൺസലിങ്, 2 തവണ ശിരോധാര, കൂടാതെ മുടിക്കുള്ള പ്രോട്ടീൻ പരിചരണം, ബോഡി പാക്ക്, ഞവരക്കിഴി, പാദ സ്നാനം.',
  },
  21: {
    occasional: [['Hair growth pack', 2], ['Protein treatment for hair', 1], ['Body pack', 2], ['Shirodhara', 2], ['Njavara Kizhi', 1], ['Foot bath', 2], ['Counselling', 4]],
    advised: [['Kizhi', 5], ['Steam bath', 3], ['Yoni Doopana', 4]],
    highlight: '4 counselling sessions; 2 each of hair growth packs, body packs and foot baths.',
    highlightMl: '4 തവണ കൗൺസലിങ്; മുടി വളർച്ചയ്ക്കുള്ള പാക്ക്, ബോഡി പാക്ക്, പാദ സ്നാനം എന്നിവ 2 തവണ വീതം.',
  },
  28: {
    occasional: [['Hair growth pack', 3], ['Protein treatment for hair', 1], ['Body pack', 3], ['Shirodhara', 3], ['Njavara Kizhi', 1], ['Foot bath', 3], ['Counselling', 5]],
    advised: [['Kizhi', 5], ['Steam bath', 4], ['Yoni Doopana', 5]],
    highlight: '5 counselling sessions; 3 each of hair growth packs, body packs, Shirodhara sessions and foot baths.',
    highlightMl: '5 തവണ കൗൺസലിങ്; മുടി വളർച്ചയ്ക്കുള്ള പാക്ക്, ബോഡി പാക്ക്, ശിരോധാര, പാദ സ്നാനം എന്നിവ 3 തവണ വീതം.',
  },
  40: {
    occasional: [['Hair growth pack', 4], ['Protein treatment for hair', 1], ['Body pack', 4], ['Shirodhara', 3], ['Njavara Kizhi', 1], ['Foot bath', 4], ['Counselling', 6]],
    advised: [['Kizhi', 6], ['Steam bath', 5], ['Yoni Doopana', 6]],
    highlight: '6 counselling sessions; 4 each of hair growth packs, body packs and foot baths.',
    highlightMl: '6 തവണ കൗൺസലിങ്; മുടി വളർച്ചയ്ക്കുള്ള പാക്ക്, ബോഡി പാക്ക്, പാദ സ്നാനം എന്നിവ 4 തവണ വീതം.',
  },
};

export function scheduleMarkup(days, language = 'en') {
  const schedule = schedules[days];
  const ml = language === 'ml';
  const nameFor = name => {
    if (!ml) return name;
    if (!malayalamNames[name]) throw new Error(`Missing Malayalam treatment label: ${name}`);
    return malayalamNames[name];
  };
  const counted = items => items.map(([name, count]) => `<li>${nameFor(name)} <strong>${count} ${ml ? 'തവണ' : count === 1 ? 'session' : 'sessions'}</strong></li>`).join('');
  return `<div class="schedule-groups">
    <section><h4>${ml ? 'ദിവസേനയുള്ള പരിചരണം' : 'Daily care'}</h4><ul>${daily.map(name => `<li>${nameFor(name)}</li>`).join('')}</ul></section>
    <section><h4>${ml ? 'ഇടവേളകളിൽ' : 'At intervals'}</h4><ul><li>${ml ? 'കേശ ധൂപനം' : 'Kesha Dhoopanam'} <strong>${ml ? 'ഒന്നിടവിട്ട ദിവസങ്ങളിൽ' : 'Alternate days'}</strong></li>${counted(schedule.occasional)}</ul></section>
    <section><h4>${ml ? 'നിർദേശപ്രകാരം' : 'As advised'}</h4><ul>${counted(schedule.advised)}<li>${ml ? 'വ്യായാമങ്ങൾ' : 'Exercises'} <strong>${ml ? 'ദിവസേന, നിർദേശപ്രകാരം' : 'Daily, as advised'}</strong></li></ul><p>${ml ? 'ഈ ഇനങ്ങൾ രോഗിയുടെ ആരോഗ്യനില അനുസരിച്ചാണെന്ന് പ്രത്യേകം നൽകിയിരിക്കുന്നു. ദിവസേനയുള്ള പരിചരണം ഉൾപ്പെടെ എല്ലാ ചികിത്സകൾക്കും വ്യക്തിഗത ആരോഗ്യപരിശോധന ആവശ്യമാണ്.' : 'These items are specifically marked as depending on the patient’s condition. Every treatment, including daily care, needs individual clinical assessment.'}</p></section>
  </div>`;
}

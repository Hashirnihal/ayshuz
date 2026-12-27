const daily = [
  'Full-body massage', 'Vethu Kuli', 'Head massage', 'Face massage',
  'Foot massage', 'Anjanam', 'Herbal hair shampoo', 'Abdominal bandage',
  'Dhoomapanam', 'Rasanadhi Churnam', 'Face pack', 'Stretch mark treatment',
];

// Frequencies transcribed from the centre's six package posters, not clinical recommendations.
export const schedules = {
  7: {
    occasional: [['Hair growth pack', 1], ['Shirodhara', 1], ['Counselling', 1]],
    advised: [['Yoni Doopana', 1]],
    highlight: '1 counselling session, 1 hair growth pack and 1 Shirodhara session.',
  },
  10: {
    occasional: [['Hair growth pack', 1], ['Shirodhara', 1], ['Kizhi', 1], ['Steam bath', 1], ['Counselling', 2]],
    advised: [['Yoni Doopana', 2]],
    highlight: '2 counselling sessions, plus 1 Kizhi and 1 steam bath; these are not listed in the 7-day schedule.',
  },
  14: {
    occasional: [['Hair growth pack', 1], ['Protein treatment for hair', 1], ['Body pack', 1], ['Shirodhara', 2], ['Njavara Kizhi', 1], ['Steam bath', 2], ['Foot bath', 1], ['Counselling', 3]],
    advised: [['Kizhi', 4], ['Yoni Doopana', 3]],
    highlight: '3 counselling sessions, 2 Shirodhara sessions, and hair protein treatment, body pack, Njavara Kizhi and foot bath.',
  },
  21: {
    occasional: [['Hair growth pack', 2], ['Protein treatment for hair', 1], ['Body pack', 2], ['Shirodhara', 2], ['Njavara Kizhi', 1], ['Foot bath', 2], ['Counselling', 4]],
    advised: [['Kizhi', 5], ['Steam bath', 3], ['Yoni Doopana', 4]],
    highlight: '4 counselling sessions; 2 each of hair growth packs, body packs and foot baths.',
  },
  28: {
    occasional: [['Hair growth pack', 3], ['Protein treatment for hair', 1], ['Body pack', 3], ['Shirodhara', 3], ['Njavara Kizhi', 1], ['Foot bath', 3], ['Counselling', 5]],
    advised: [['Kizhi', 5], ['Steam bath', 4], ['Yoni Doopana', 5]],
    highlight: '5 counselling sessions; 3 each of hair growth packs, body packs, Shirodhara sessions and foot baths.',
  },
  40: {
    occasional: [['Hair growth pack', 4], ['Protein treatment for hair', 1], ['Body pack', 4], ['Shirodhara', 3], ['Njavara Kizhi', 1], ['Foot bath', 4], ['Counselling', 6]],
    advised: [['Kizhi', 6], ['Steam bath', 5], ['Yoni Doopana', 6]],
    highlight: '6 counselling sessions; 4 each of hair growth packs, body packs and foot baths.',
  },
};

export function scheduleMarkup(days) {
  const schedule = schedules[days];
  const counted = items => items.map(([name, count]) => `<li>${name} <strong>${count} ${count === 1 ? 'session' : 'sessions'}</strong></li>`).join('');
  return `<div class="schedule-groups">
    <section><h4>Daily care</h4><ul>${daily.map(name => `<li>${name}</li>`).join('')}</ul></section>
    <section><h4>At intervals</h4><ul><li>Kesha Dhoopanam <strong>Alternate days</strong></li>${counted(schedule.occasional)}</ul></section>
    <section><h4>As advised</h4><ul>${counted(schedule.advised)}<li>Exercises <strong>Daily, as advised</strong></li></ul><p>These items are specifically marked as depending on the patient’s condition. Every treatment, including daily care, needs individual clinical assessment.</p></section>
  </div>`;
}

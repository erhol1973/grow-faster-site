(() => {
  'use strict';
  const root = document.querySelector('.compass');
  const find = selector => root.querySelector(selector);
  const fields = find('#goals');
  const add = find('#add-goal');
  const result = find('#result');
  let focusedGoal;

  function goals() {
    return Array.from(fields.children, (row, index) => ({
      number: index + 1,
      name: row.querySelector('input').value.trim(),
      impact: Number(row.querySelector('.impact').value),
      delay: Number(row.querySelector('.delay').value)
    })).filter(goal => goal.name);
  }

  function updateMap() {
    result.hidden = true;
    add.hidden = fields.children.length === 3;
    const data = goals();
    const plot = find('#plot');
    const key = find('#map-key');
    plot.replaceChildren();
    key.replaceChildren();
    find('#empty-map').hidden = data.length > 0;
    for (const goal of data) {
      const group = data.filter(other => goal.impact === other.impact && goal.delay === other.delay);
      const offset = (group.indexOf(goal) - (group.length - 1) / 2) * 24;
      const dot = document.createElement('span');
      dot.textContent = goal.number;
      dot.style.left = 'calc(' + ((goal.impact - 0.5) * 100 / 3) + '% + ' + offset + 'px)';
      dot.style.bottom = ((goal.delay - 0.5) * 100 / 3) + '%';
      plot.append(dot);
      const entry = document.createElement('li');
      entry.textContent = goal.number + ' · ' + goal.name;
      key.append(entry);
    }
    for (const row of fields.children) {
      row.querySelector('button').hidden = row !== fields.lastElementChild || fields.children.length === 1;
    }
  }

  function addGoal(focus) {
    const row = find('#goal-template').content.firstElementChild.cloneNode(true);
    row.querySelector('legend span').textContent = fields.children.length + 1;
    row.querySelector('button').addEventListener('click', () => {
      row.remove();
      updateMap();
      add.focus();
    });
    fields.append(row);
    updateMap();
    if (focus) row.querySelector('input').focus();
  }

  function showTrial() {
    const trial = find('#block').value;
    const list = find('#trial-' + trial).content.cloneNode(true);
    find('#steps').replaceChildren(list);
  }

  add.addEventListener('click', () => addGoal(true));
  fields.addEventListener('input', event => {
    if (event.target.matches('input')) {
      event.target.setCustomValidity(event.target.value.trim() ? '' : fields.dataset.required);
    }
    updateMap();
  });
  find('#compare').addEventListener('submit', event => {
    event.preventDefault();
    const score = goal => goal.impact * goal.delay;
    const ranked = goals().sort((a, b) => score(b) - score(a) || b.impact - a.impact || a.number - b.number);
    focusedGoal = ranked[0];
    find('#winner span').textContent = focusedGoal.name;
    find('#scores').textContent = ranked.map(goal => goal.name + ' (' + score(goal) + '/9)').join(' · ');
    find('#block').value = '3';
    showTrial();
    result.hidden = false;
    find('#winner').focus();
  });
  find('#block').addEventListener('change', showTrial);
  find('#print').addEventListener('click', () => window.print());
  find('#review').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = [
      focusedGoal.name,
      find('#block').selectedOptions[0].textContent,
      ...Array.from(find('#steps').children, (node, index) => (index + 1) + '. ' + node.textContent),
      form.dataset.reply + ' ' + find('#email').value
    ].join('\n\n');
    location.href = 'mailto:info@grow-faster.be?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(body);
  });
  addGoal(false);
})();

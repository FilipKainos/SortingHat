// State
let teams = [];
let people = [];
let draftOrder = [];
let draftResults = {};
let draftIndex = 0;
let phase = 'setup';
let roundTeamOrders = [];

// DOM Elements
const setupPhase = document.getElementById('setup-phase');
const draftPhase = document.getElementById('draft-phase');
const resultsPhase = document.getElementById('results-phase');
const teamForm = document.getElementById('team-form');
const teamNameInput = document.getElementById('team-name');
const teamList = document.getElementById('team-list');
const personForm = document.getElementById('person-form');
const personNameInput = document.getElementById('person-name');
const personList = document.getElementById('person-list');
const setupError = document.getElementById('setup-error');
const startDraftBtn = document.getElementById('start-draft');
const teamSizeInput = document.getElementById('team-size');
let maxTeamSize = null;
const draftBoard = document.getElementById('draft-board');
const draftProgress = document.getElementById('draft-progress');
const nextPickBtn = document.getElementById('next-pick');
const remainingPeople = document.getElementById('remaining-people');
const resultsBoard = document.getElementById('results-board');
const restartBtn = document.getElementById('restart');

// Utility
function renderTeams() {
  teamList.innerHTML = '';
  teams.forEach((team, i) => {
    const li = document.createElement('li');
    li.textContent = team;
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.onclick = () => editTeam(i);
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => showTeamDeleteConfirm(i, li, edit, del);
    li.append(' ', edit, del);
    teamList.appendChild(li);
  });
}

function showTeamDeleteConfirm(i, li, editBtn, delBtn) {
  // Remove edit and delete buttons
  editBtn.style.display = 'none';
  delBtn.style.display = 'none';
  // Add confirmation prompt
  const confirmSpan = document.createElement('span');
  confirmSpan.style.marginLeft = '0.5rem';
  confirmSpan.textContent = 'Are you sure? ';
  const yesBtn = document.createElement('button');
  yesBtn.textContent = 'Y';
  yesBtn.style.marginLeft = '0.2rem';
  yesBtn.onclick = () => {
    teams.splice(i, 1);
    renderTeams();
    clearSetupError();
  };
  const noBtn = document.createElement('button');
  noBtn.textContent = 'N';
  noBtn.style.marginLeft = '0.2rem';
  noBtn.onclick = () => {
    confirmSpan.remove();
    editBtn.style.display = '';
    delBtn.style.display = '';
  };
  confirmSpan.appendChild(yesBtn);
  confirmSpan.appendChild(noBtn);
  li.appendChild(confirmSpan);
}
function renderPeople() {
  personList.innerHTML = '';
  people.forEach((person, i) => {
    const li = document.createElement('li');
    li.textContent = person;
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.onclick = () => editPerson(i);
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => showPersonDeleteConfirm(i, li, edit, del);
    li.append(' ', edit, del);
    personList.appendChild(li);
  });
}

function showPersonDeleteConfirm(i, li, editBtn, delBtn) {
  editBtn.style.display = 'none';
  delBtn.style.display = 'none';
  const confirmSpan = document.createElement('span');
  confirmSpan.style.marginLeft = '0.5rem';
  confirmSpan.textContent = 'Are you sure? ';
  const yesBtn = document.createElement('button');
  yesBtn.textContent = 'Y';
  yesBtn.style.marginLeft = '0.2rem';
  yesBtn.onclick = () => {
    people.splice(i, 1);
    renderPeople();
    clearSetupError();
  };
  const noBtn = document.createElement('button');
  noBtn.textContent = 'N';
  noBtn.style.marginLeft = '0.2rem';
  noBtn.onclick = () => {
    confirmSpan.remove();
    editBtn.style.display = '';
    delBtn.style.display = '';
  };
  confirmSpan.appendChild(yesBtn);
  confirmSpan.appendChild(noBtn);
  li.appendChild(confirmSpan);
}
function showPhase(p) {
  setupPhase.classList.toggle('hidden', p !== 'setup');
  draftPhase.classList.toggle('hidden', p !== 'draft');
  resultsPhase.classList.toggle('hidden', p !== 'results');
  phase = p;
}
function validateSetup() {
  if (teams.length < 2) return 'At least 2 teams required.';
  if (people.length < 2) return 'At least 2 participants required.';
  if (teams.length > people.length) return 'Number of teams cannot exceed number of participants.';
  if (teamSizeInput.value) {
    const val = parseInt(teamSizeInput.value, 10);
    if (isNaN(val) || val < 1) return 'Max team size must be a positive integer.';
    if (val * teams.length < people.length) return 'Not enough teams or team size too small for all participants.';
  }
  return '';
}

// Team/Person Management
teamForm.onsubmit = e => {
  e.preventDefault();
  const name = teamNameInput.value.trim();
  if (!name) {
    showSetupError('Team name cannot be empty.');
    return;
  }
  if (teams.includes(name)) {
    showSetupError('Team name must be unique.');
    return;
  }
  teams.push(name);
  teamNameInput.value = '';
  renderTeams();
  clearSetupError();
};
personForm.onsubmit = e => {
  e.preventDefault();
  const name = personNameInput.value.trim();
  if (!name) {
    showSetupError('Participant name cannot be empty.');
    return;
  }
  if (people.includes(name)) {
    showSetupError('Participant name must be unique.');
    return;
  }
  people.push(name);
  personNameInput.value = '';
  renderPeople();
  clearSetupError();
};

function showSetupError(msg) {
  setupError.textContent = msg;
  setupError.classList.add('active');
}
function clearSetupError() {
  setupError.textContent = '';
  setupError.classList.remove('active');
}
// deleteTeam and deletePerson replaced by inline confirmation
function editPerson(i) {
  const current = people[i];
  const newName = prompt('Edit participant name:', current);
  if (newName === null) return; // Cancelled
  const trimmed = newName.trim();
  if (!trimmed) {
    showSetupError('Participant name cannot be empty.');
    return;
  }
  if (people.includes(trimmed) && trimmed !== current) {
    showSetupError('Participant name must be unique.');
    return;
  }
  people[i] = trimmed;
  renderPeople();
  clearSetupError();
}
function deletePerson(i) {
  if (confirm(`Are you sure you want to delete participant "${people[i]}"?`)) {
    people.splice(i, 1);
    renderPeople();
    clearSetupError();
  }
}

// Draft Logic
function startDraft() {
  const err = validateSetup();
  if (err) {
    showSetupError(err);
    return;
  }
  clearSetupError();
  // Prepare draft
  draftOrder = shuffle([...people]);
  draftResults = {};
  teams.forEach(t => draftResults[t] = []);
  draftIndex = 0;
  maxTeamSize = teamSizeInput.value ? parseInt(teamSizeInput.value, 10) : null;
  // Prepare random team order for each round
  roundTeamOrders = [];
  const rounds = Math.ceil(draftOrder.length / teams.length);
  for (let r = 0; r < rounds; r++) {
    roundTeamOrders.push(shuffle([...teams]));
  }
  showPhase('draft');
  renderDraft();
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function renderDraft() {
  // Visual round-based board
  // Only create the table once and update cells for new picks
  // Remove any previous flex card layout
  const oldCards = draftBoard.querySelector('.draft-cards-flex');
  if (oldCards) oldCards.remove();
  if (!draftBoard.table) {
    const rounds = Math.ceil(people.length / teams.length);
    const table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    // Header row: team names
    const header = document.createElement('tr');
    teams.forEach((t, idx) => {
      const th = document.createElement('th');
      th.textContent = t;
      th.style.padding = '0.5rem';
      th.style.background = '#fff6e0';
      th.style.color = '#fc575eaa';
      th.style.fontWeight = 'bold';
      th.style.fontSize = '1.1rem';
      th.style.borderRadius = '7px 7px 0 0';
      header.appendChild(th);
    });
    table.appendChild(header);
    // Rows: rounds
    for (let r = 0; r < rounds; r++) {
      const row = document.createElement('tr');
      teams.forEach((t, idx) => {
        const td = document.createElement('td');
        td.style.textAlign = 'center';
        td.style.padding = '0.4rem 0.2rem';
        td.style.background = '#fff';
        td.style.borderBottom = '1px solid #f7b42c33';
        td.style.minWidth = '90px';
        td.style.fontWeight = '500';
        td.style.fontSize = '1rem';
        td.style.borderRadius = '0 0 7px 7px';
        td.textContent = '';
        row.appendChild(td);
      });
      table.appendChild(row);
    }
    draftBoard.innerHTML = '';
  // Always wrap table in a scrollable div with .scroll-x
  const scrollDiv = document.createElement('div');
  scrollDiv.className = 'scroll-x';
  scrollDiv.appendChild(table);
  draftBoard.appendChild(scrollDiv);
  draftBoard.table = table;
    // --- FLEX CARD LAYOUT FOR MOBILE ---
    const cardsFlex = document.createElement('div');
    cardsFlex.className = 'draft-cards-flex';
    cardsFlex.style.display = 'none'; // default hidden, shown by CSS on mobile
    teams.forEach((t, idx) => {
      const card = document.createElement('div');
      card.className = 'draft-card';
      // Team name
      const name = document.createElement('div');
      name.className = 'team-name';
      name.textContent = t;
      card.appendChild(name);
      // Team picks (vertical)
      for (let r = 0; r < rounds; r++) {
        const pickCell = document.createElement('div');
        pickCell.className = 'team-picks';
        // If pick exists, show it
        if (table.rows[r+1] && table.rows[r+1].cells[idx] && table.rows[r+1].cells[idx].textContent) {
          pickCell.textContent = table.rows[r+1].cells[idx].textContent;
        } else {
          pickCell.textContent = '';
        }
        card.appendChild(pickCell);
      }
      cardsFlex.appendChild(card);
    });
    cardsFlex.style.gap = '1rem';
    cardsFlex.style.marginTop = '0.5rem';
    draftBoard.appendChild(cardsFlex);
  }
  // After updating table, update flex cards for mobile
  const cardsFlex = draftBoard.querySelector('.draft-cards-flex');
  if (cardsFlex && draftBoard.table) {
    // Update picks in cards
    const rounds = Math.ceil(people.length / teams.length);
    teams.forEach((t, idx) => {
      const card = cardsFlex.children[idx];
      if (!card) return;
      // Update picks
      let pickIdx = 0;
      for (let r = 0; r < rounds; r++) {
        const pickCell = card.querySelectorAll('.team-picks')[r];
        if (draftBoard.table.rows[r+1] && draftBoard.table.rows[r+1].cells[idx]) {
          pickCell.textContent = draftBoard.table.rows[r+1].cells[idx].textContent;
        } else {
          pickCell.textContent = '';
        }
        pickIdx++;
      }
    });
  }
  // Update only the changed cell
  const table = draftBoard.table;
  const rounds = Math.ceil(people.length / teams.length);
  for (let r = 0; r < rounds; r++) {
    for (let idx = 0; idx < teams.length; idx++) {
      const t = teams[idx];
      const td = table.rows[r+1]?.cells[idx];
      if (td) {
        td.textContent = draftResults[t][r] || '';
        td.classList.remove('latest-pick');
      }
    }
  }
  // Highlight the most recent pick
  if (draftIndex > 0) {
    const lastPickIdx = draftIndex - 1;
    const lastRound = Math.floor(lastPickIdx / teams.length);
    const lastPickInRound = lastPickIdx % teams.length;
    const lastTeamOrder = roundTeamOrders[lastRound] || teams;
    const lastTeam = lastTeamOrder[lastPickInRound];
    const teamIdx = teams.indexOf(lastTeam);
    const td = table.rows[lastRound+1]?.cells[teamIdx];
    if (td) td.classList.add('latest-pick');
  }

  // Figure out current round and team
  const round = Math.floor(draftIndex / teams.length);
  const pickInRound = draftIndex % teams.length;
  const teamOrder = roundTeamOrders[round] || teams;
  const teamTurn = teamOrder[pickInRound] || '';

  if (draftIndex >= draftOrder.length) {
    draftProgress.innerHTML = `<span style='color:#f7b42c'>Draft complete!</span>`;
    remainingPeople.innerHTML = `<strong>0</strong> participant(s) left.`;
    nextPickBtn.disabled = false;
    nextPickBtn.textContent = 'Finish Draft';
  } else {
    draftProgress.innerHTML = `<span style=\"color:#f7b42c\">Round ${round+1}</span> – <span style=\"color:#fc575e;font-weight:700\">${teamTurn}</span>'s turn`;
    const unassigned = draftOrder.slice(draftIndex);
    const remaining = unassigned.length;
    remainingPeople.innerHTML = `<strong>${remaining}</strong> participant(s) left: <span style=\"color:#fc575e\">${unassigned.join(', ')}</span>`;
    nextPickBtn.disabled = false;
    nextPickBtn.textContent = draftIndex === draftOrder.length - 1 ? 'Finish Draft' : 'Next Pick';
  }
}
nextPickBtn.onclick = () => {
  if (draftIndex < draftOrder.length) {
    // Use randomized team order for each round
    const round = Math.floor(draftIndex / teams.length);
    const pickInRound = draftIndex % teams.length;
    const teamOrder = roundTeamOrders[round] || teams;
    // Find next team that hasn't reached max size (if set)
    let team = null;
    let searchCount = 0;
    do {
      team = teamOrder[(pickInRound + searchCount) % teams.length];
      searchCount++;
    } while (
      maxTeamSize && draftResults[team].length >= maxTeamSize && searchCount <= teams.length
    );
    if (maxTeamSize && draftResults[team].length >= maxTeamSize) {
      // All teams are full, skip pick
      draftIndex++;
      renderDraft();
      return;
    }
    draftResults[team].push(draftOrder[draftIndex]);
    draftIndex++;
    renderDraft();
    if (draftIndex >= draftOrder.length) {
      nextPickBtn.textContent = 'Finish Draft';
    }
  } else {
    // If not all picks are made, auto-assign remaining participants
    while (draftIndex < draftOrder.length) {
      const round = Math.floor(draftIndex / teams.length);
      const pickInRound = draftIndex % teams.length;
      const teamOrder = roundTeamOrders[round] || teams;
      // Find next team that hasn't reached max size (if set)
      let team = null;
      let searchCount = 0;
      do {
        team = teamOrder[(pickInRound + searchCount) % teams.length];
        searchCount++;
      } while (
        maxTeamSize && draftResults[team].length >= maxTeamSize && searchCount <= teams.length
      );
      if (maxTeamSize && draftResults[team].length >= maxTeamSize) {
        draftIndex++;
        continue;
      }
      draftResults[team].push(draftOrder[draftIndex]);
      draftIndex++;
    }
    showResults();
  }
};
function showResults() {
  showPhase('results');
  resultsBoard.innerHTML = '';
  // Show fun message
  const msg = document.createElement('div');
  msg.style.textAlign = 'center';
  msg.style.fontSize = '1.4rem';
  msg.style.fontWeight = '700';
  msg.style.margin = '1.2rem 0 0.5rem 0';
  msg.style.color = '#fc575e';
  msg.innerHTML = '🎉 Draft Complete! Teams are ready! 🎉';
  resultsBoard.appendChild(msg);
  // Team cards
  const cardWrap = document.createElement('div');
  cardWrap.style.display = 'flex';
  cardWrap.style.flexWrap = 'wrap';
  cardWrap.style.justifyContent = 'center';
  cardWrap.style.gap = '1.5rem';
  teams.forEach(t => {
    const card = document.createElement('div');
    card.style.background = 'linear-gradient(120deg,#fff6e0 60%,#f7b42c22 100%)';
    card.style.borderRadius = '12px';
    card.style.boxShadow = '0 2px 12px #fc575e18';
    card.style.padding = '1.2rem 1.5rem';
    card.style.minWidth = '180px';
    card.style.textAlign = 'center';
    card.style.fontWeight = '600';
    card.style.fontSize = '1.08rem';
    card.style.transition = 'transform 0.2s';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.alignItems = 'center';
    card.style.border = '2px solid #f7b42c33';
    card.innerHTML = `<div style=\"color:#fc575e;font-size:1.15rem;font-weight:700;margin-bottom:0.7rem;\">${t}</div>`;
    const ul = document.createElement('ul');
    ul.style.listStyle = 'none';
    ul.style.padding = '0';
    ul.style.margin = '0';
    draftResults[t].forEach(p => {
      const li = document.createElement('li');
      li.textContent = p;
      li.style.background = '#fff';
      li.style.margin = '0.2rem 0';
      li.style.padding = '0.3rem 0.7rem';
      li.style.borderRadius = '6px';
      li.style.color = '#fc575e';
      li.style.fontWeight = '500';
      ul.appendChild(li);
    });
    card.appendChild(ul);
    cardWrap.appendChild(card);
  });
  // Always wrap cards in a scrollable div
  const scrollDiv = document.createElement('div');
  scrollDiv.className = 'scroll-x';
  scrollDiv.appendChild(cardWrap);
  resultsBoard.appendChild(scrollDiv);
  // Animate confetti
  launchConfetti();
}
// Confetti animation
function launchConfetti() {
  const confetti = document.querySelector('.confetti');
  if (!confetti) return;
  confetti.innerHTML = '';
  const colors = ['#fc575e', '#f7b42c', '#fff6e0', '#ffe3c0'];
  const count = 40;
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.style.setProperty('--color', colors[Math.floor(Math.random()*colors.length)]);
    span.style.setProperty('--top', Math.random()*10 + '%');
    span.style.setProperty('--left', Math.random()*100 + '%');
    span.style.opacity = 0.7 + Math.random()*0.3;
    span.style.width = span.style.height = (10 + Math.random()*10) + 'px';
    span.style.animationDelay = (Math.random()*1.5) + 's';
    confetti.appendChild(span);
  }
  // Remove confetti after 3s
  setTimeout(() => {
    confetti.innerHTML = '';
  }, 3200);
}
startDraftBtn.onclick = startDraft;
restartBtn.onclick = () => {
  // Only clear draft assignments/results, keep teams and people for a new draft
  draftOrder = [];
  draftResults = {};
  draftIndex = 0;
  showPhase('setup');
  clearSetupError();
};
// Initial render
renderTeams();
renderPeople();
showPhase('setup');

const API_BASE = '/api/uniproof';

const contributionForm = document.getElementById('contributionForm');
const mineForm = document.getElementById('mineForm');
const walletForm = document.getElementById('walletForm');

const statusBox = document.getElementById('statusBox');
const pendingBox = document.getElementById('pendingBox');
const leaderboardBox = document.getElementById('leaderboardBox');
const ledgerBox = document.getElementById('ledgerBox');
const walletBox = document.getElementById('walletBox');

const refreshPendingBtn = document.getElementById('refreshPendingBtn');
const refreshLedgerBtn = document.getElementById('refreshLedgerBtn');
const refreshLeaderboardBtn = document.getElementById('refreshLeaderboardBtn');
const validateLedgerBtn = document.getElementById('validateLedgerBtn');

const setStatus = (message, data = null) => {
  statusBox.textContent = data ? `${message}\n\n${JSON.stringify(data, null, 2)}` : message;
};

const renderEmpty = (element, text) => {
  element.innerHTML = `<div class="item">${text}</div>`;
};

const renderPending = async () => {
  const response = await fetch(`${API_BASE}/pending`);
  const data = await response.json();

  if (!data.pendingContributions || data.pendingContributions.length === 0) {
    renderEmpty(pendingBox, 'No pending contributions.');
    return;
  }

  pendingBox.innerHTML = data.pendingContributions
    .map(
      (item) => `
        <div class="item">
          <strong>${item.studentName}</strong> (${item.studentId})
          <span class="badge">${item.category}</span>
          <div>Hours: ${item.hours}</div>
          <div>Reward: ${item.tokenReward} tokens</div>
          <div>Location: ${item.location}</div>
          <div>Description: ${item.description}</div>
        </div>
      `
    )
    .join('');
};

const renderLeaderboard = async () => {
  const response = await fetch(`${API_BASE}/leaderboard`);
  const data = await response.json();

  if (!data.leaderboard || data.leaderboard.length === 0) {
    renderEmpty(leaderboardBox, 'No leaderboard data yet.');
    return;
  }

  leaderboardBox.innerHTML = data.leaderboard
    .map(
      (item, index) => `
        <div class="item">
          <strong>#${index + 1} ${item.studentName}</strong> (${item.studentId})
          <span class="badge">${item.reputationTier}</span>
          <div>Total Tokens: ${item.totalTokens}</div>
          <div>Total Hours: ${item.totalHours}</div>
          <div>Contributions: ${item.contributionCount}</div>
        </div>
      `
    )
    .join('');
};

const renderLedger = async () => {
  const response = await fetch(`${API_BASE}/ledger`);
  const data = await response.json();

  if (!data.ledger || data.ledger.length === 0) {
    renderEmpty(ledgerBox, 'No blocks found.');
    return;
  }

  ledgerBox.innerHTML = data.ledger
    .map(
      (block) => `
        <div class="item">
          <strong>Block #${block.blockNumber}</strong>
          <div>Miner: ${block.miner}</div>
          <div>Timestamp: ${block.timestamp}</div>
          <div>Nonce: ${block.nonce}</div>
          <div>Hash: ${block.hash}</div>
          <div>Previous Hash: ${block.previousHash}</div>
          <div>Contributions in Block: ${block.contributions.length}</div>
        </div>
      `
    )
    .join('');
};

const renderWallet = (wallet) => {
  walletBox.innerHTML = `
    <div class="item">
      <strong>${wallet.studentName}</strong> (${wallet.studentId})
      <span class="badge">${wallet.reputationTier}</span>
      <div>Total Tokens: ${wallet.totalTokens}</div>
      <div>Total Hours: ${wallet.totalHours}</div>
      <div>Contribution Count: ${wallet.contributionCount}</div>
    </div>
  `;
};

contributionForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(contributionForm);
  const payload = {
    studentId: String(formData.get('studentId')),
    studentName: String(formData.get('studentName')),
    category: String(formData.get('category')),
    hours: Number(formData.get('hours')),
    location: String(formData.get('location')),
    description: String(formData.get('description'))
  };

  const response = await fetch(`${API_BASE}/contributions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  setStatus(response.ok ? 'Contribution submitted successfully.' : 'Failed to submit contribution.', data);

  if (response.ok) {
    contributionForm.reset();
    await renderPending();
  }
});

mineForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(mineForm);
  const payload = {
    miner: String(formData.get('miner'))
  };

  const response = await fetch(`${API_BASE}/mine`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  setStatus(response.ok ? 'Block mined successfully.' : 'Mining failed.', data);

  if (response.ok) {
    mineForm.reset();
    await renderPending();
    await renderLedger();
    await renderLeaderboard();
  }
});

walletForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(walletForm);
  const studentId = String(formData.get('walletStudentId'));

  const response = await fetch(`${API_BASE}/wallet/${encodeURIComponent(studentId)}`);
  const data = await response.json();

  setStatus(response.ok ? 'Wallet loaded successfully.' : 'Wallet lookup failed.', data);

  if (response.ok) {
    renderWallet(data);
  } else {
    renderEmpty(walletBox, 'Wallet not found.');
  }
});

refreshPendingBtn.addEventListener('click', renderPending);
refreshLedgerBtn.addEventListener('click', renderLedger);
refreshLeaderboardBtn.addEventListener('click', renderLeaderboard);

validateLedgerBtn.addEventListener('click', async () => {
  const response = await fetch(`${API_BASE}/ledger/validate`);
  const data = await response.json();
  setStatus(response.ok ? 'Ledger validation complete.' : 'Ledger validation failed.', data);
});

const init = async () => {
  try {
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    setStatus('Frontend connected to backend.', healthData);

    await renderPending();
    await renderLedger();
    await renderLeaderboard();
    renderEmpty(walletBox, 'Search for a student wallet.');
  } catch (error) {
    setStatus('Could not connect to backend.', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

init();
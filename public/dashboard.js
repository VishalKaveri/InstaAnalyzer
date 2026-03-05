/**
 * Instagram Analyzer - Dashboard Script
 * Displays analytics and manages filters/search
 */

let analyticsData = null;
let currentFilter = 'all';
let currentSearch = '';

/**
 * Initialize dashboard on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  // Get analytics data from session storage
  const stored = sessionStorage.getItem('analyticsData');

  if (!stored) {
    window.location.href = '/';
    return;
  }

  analyticsData = JSON.parse(stored);

  // Initialize the dashboard
  initializeDashboard();
  setupEventListeners();
});

/**
 * Initialize dashboard with data
 */
function initializeDashboard() {
  const summary = analyticsData.summary;
  const lists = analyticsData.lists;

  // Update summary cards
  document.getElementById('totalFollowers').textContent = formatNumber(summary.totalFollowers);
  document.getElementById('totalFollowing').textContent = formatNumber(summary.totalFollowing);
  document.getElementById('mutualFollowers').textContent = formatNumber(summary.mutualFollowers);
  document.getElementById('notFollowingBack').textContent = formatNumber(summary.notFollowingBack);
  document.getElementById('youDontFollowBack').textContent = formatNumber(summary.youDontFollowBack);
  document.getElementById('engagementRate').textContent = summary.engagementRate + '%';

  // Update percent badges
  document.getElementById('mutualPercent').textContent = `(${summary.mutualPercent}% of followers)`;

  // Update count badges
  document.getElementById('allCount').textContent = formatNumber(lists.followers.length);
  document.getElementById('mutualCount').textContent = formatNumber(lists.mutualFollowers.length);
  document.getElementById('notFollowingCount').textContent = formatNumber(lists.notFollowingBack.length);
  document.getElementById('youDontCount').textContent = formatNumber(lists.youDontFollowBack.length);
  document.getElementById('followersCount').textContent = formatNumber(lists.followers.length);
  document.getElementById('followingCount').textContent = formatNumber(lists.following.length);

  // Populate lists
  populateLists(lists);

  // If extras exist create their UI
  if (lists.extras) {
    createExtraLists(lists.extras);
  }

  // Create chart
  createEngagementChart(summary);
}

/**
 * Setup event listeners for filters and search
 */
function setupEventListeners() {
  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.dataset.filter;
      updateVisibleLists();
      performSearch();
    });
  });

  // Search input
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.toLowerCase().trim();
    performSearch();
  });

  // Back button
  const backBtn = document.getElementById('backBtn');
  backBtn.addEventListener('click', () => {
    sessionStorage.removeItem('analyticsData');
    window.location.href = '/';
  });

  // Export buttons (delegated to catch dynamic elements)
  document.body.addEventListener('click', e => {
    if (e.target.classList.contains('btn-export')) {
      const listType = e.target.dataset.list;
      exportToCSV(listType);
    }
    // Handle user name clicks for modal
    if (e.target.classList.contains('user-name')) {
      const username = e.target.dataset.username;
      showUserModal(username);
    }
  });

  // Modal close
  const modal = document.getElementById('userModal');
  const closeBtn = document.querySelector('.close');
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  window.addEventListener('click', e => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
}

/**
 * Populate user lists
 */
function populateLists(lists) {
  renderUserList('mutualList', lists.mutualFollowers);
  renderUserList('notFollowingList', lists.notFollowingBack);
  renderUserList('youDontList', lists.youDontFollowBack);
  renderUserList('followersList', lists.followers);
  renderUserList('followingList', lists.following);

  // All list combines all three comparison categories (not raw followers/following)
  const allUsers = Array.from(new Set([
    ...lists.mutualFollowers,
    ...lists.notFollowingBack,
    ...lists.youDontFollowBack
  ])).sort();
  renderUserList('allList', allUsers);
}

/**
 * Render user list with usernames
 */
function renderUserList(elementId, usernames) {
  const container = document.getElementById(elementId);
  container.innerHTML = '';

  if (usernames.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🙈</div><p>No users found</p></div>';
    return;
  }

  usernames.forEach(username => {
    const userItem = document.createElement('div');
    userItem.className = 'user-item';
    userItem.innerHTML = `
      <span class="user-name" data-username="${username}">@${username}</span>
      <a href="https://instagram.com/${username}" target="_blank" rel="noopener noreferrer" class="insta-link" title="View on Instagram">📷</a>
    `;
    container.appendChild(userItem);
  });
}

/**
 * Update visible lists based on current filter
 */
function updateVisibleLists() {
  document.querySelectorAll('.list-container').forEach(container => {
    container.classList.add('hidden');
  });

  switch (currentFilter) {
    case 'followers':
      document.getElementById('followersContainer').classList.remove('hidden');
      break;
    case 'following':
      document.getElementById('followingContainer').classList.remove('hidden');
      break;
    case 'mutual':
      document.getElementById('mutualContainer').classList.remove('hidden');
      break;
    case 'not-following-back':
      document.getElementById('notFollowingContainer').classList.remove('hidden');
      break;
    case 'you-dont-follow':
      document.getElementById('youDontContainer').classList.remove('hidden');
      break;
    case 'extras':
      document.getElementById('extrasContainer').classList.remove('hidden');
      break;
    default:
      document.getElementById('allContainer').classList.remove('hidden');
  }
}

/**
 * Perform search and filter users
 */
function performSearch() {
  const lists = analyticsData.lists;
  let filteredList = [];

  switch (currentFilter) {
    case 'followers':
      filteredList = lists.followers;
      break;
    case 'following':
      filteredList = lists.following;
      break;
    case 'mutual':
      filteredList = lists.mutualFollowers;
      break;
    case 'not-following-back':
      filteredList = lists.notFollowingBack;
      break;
    case 'you-dont-follow':
      filteredList = lists.youDontFollowBack;
      break;
    case 'extras':
      // extras handled separately below
      break;
    default:
      filteredList = Array.from(new Set([
        ...lists.mutualFollowers,
        ...lists.notFollowingBack,
        ...lists.youDontFollowBack
      ])).sort();
  }

  // Apply search filter
  if (currentSearch && currentFilter !== 'extras') {
    filteredList = filteredList.filter(username =>
      username.toLowerCase().includes(currentSearch)
    );
  }

  // Update the current list display or extras
  if (currentFilter === 'extras') {
    createExtraLists(lists.extras || {}, currentSearch);
  } else {
    const listId = getListIdFromFilter();
    if (listId) {
      renderUserList(listId, filteredList);
    }
  }
}

/**
 * Get list element ID from current filter
 */
function getListIdFromFilter() {
  switch (currentFilter) {
    case 'followers':
      return 'followersList';
    case 'following':
      return 'followingList';
    case 'mutual':
      return 'mutualList';
    case 'not-following-back':
      return 'notFollowingList';
    case 'you-dont-follow':
      return 'youDontList';
    default:
      return 'allList';
  }
}

// helpers for rendering extras
function isValidUsername(u) {
  return typeof u === 'string' && /^[a-z0-9._]+$/.test(u);
}

function createExtraLists(extras, filterText = '') {
  const container = document.getElementById('extrasList');
  container.innerHTML = '';

  if (!extras || Object.keys(extras).length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No additional data available</p></div>';
    return;
  }

  Object.entries(extras).forEach(([key, arr]) => {
    // if the value is not an array, just show JSON string
    if (!Array.isArray(arr)) {
      const section = document.createElement('div');
      section.className = 'extra-section';
      section.innerHTML = `<h3>${key.replace(/_/g, ' ')}</h3><pre>${JSON.stringify(arr, null, 2)}</pre>`;
      container.appendChild(section);
      return;
    }

    let list = arr;
    if (filterText) {
      list = list.filter(u => u.toLowerCase().includes(filterText.toLowerCase()));
    }
    const section = document.createElement('div');
    section.className = 'extra-section';
    section.innerHTML = `
      <div class="list-header">
        <h3>${key.replace(/_/g, ' ')}</h3>
        <span class="count-badge">${formatNumber(list.length)}</span>
        <button class="btn-export" data-list="extra:${key}">📥 Export</button>
      </div>
      <div class="user-list"></div>
    `;
    const listContainer = section.querySelector('.user-list');
    list.forEach(u => {
      const item = document.createElement('div');
      item.className = 'user-item';
      if (isValidUsername(u)) {
        item.innerHTML = `
          <span class="user-name" data-username="${u}">@${u}</span>
          <a href="https://instagram.com/${u}" target="_blank" rel="noopener noreferrer" class="insta-link" title="View on Instagram">📷</a>
        `;
      } else {
        item.textContent = JSON.stringify(u);
      }
      listContainer.appendChild(item);
    });
    container.appendChild(section);
  });
}

/**
 * Show user details modal
 */
function showUserModal(username) {
  const modal = document.getElementById('userModal');
  const modalUsername = document.getElementById('modalUsername');
  const modalDetails = document.getElementById('modalDetails');
  const modalInstaLink = document.getElementById('modalInstaLink');

  modalUsername.textContent = `@${username}`;
  modalInstaLink.href = `https://instagram.com/${username}`;

  const lists = analyticsData.lists;
  const followers = new Set(lists.followers || []);
  const following = new Set(lists.following || []);
  const mutual = new Set(lists.mutualFollowers || []);
  const notFollowingBack = new Set(lists.notFollowingBack || []);
  const youDontFollow = new Set(lists.youDontFollowBack || []);

  const isFollower = followers.has(username);
  const isFollowing = following.has(username);
  const isMutual = mutual.has(username);
  const isNotFollowingBack = notFollowingBack.has(username);
  const isYouDontFollow = youDontFollow.has(username);

  // Check extras
  const extrasPresence = {};
  if (lists.extras) {
    Object.entries(lists.extras).forEach(([key, arr]) => {
      if (Array.isArray(arr) && arr.includes(username)) {
        extrasPresence[key] = true;
      }
    });
  }

  modalDetails.innerHTML = `
    <p><strong>Follows you:</strong> <span class="${isFollower ? 'status-yes' : 'status-no'}">${isFollower ? 'Yes' : 'No'}</span></p>
    <p><strong>You follow:</strong> <span class="${isFollowing ? 'status-yes' : 'status-no'}">${isFollowing ? 'Yes' : 'No'}</span></p>
    <p><strong>Mutual:</strong> <span class="${isMutual ? 'status-yes' : 'status-no'}">${isMutual ? 'Yes' : 'No'}</span></p>
    <p><strong>Not following back:</strong> <span class="${isNotFollowingBack ? 'status-yes' : 'status-no'}">${isNotFollowingBack ? 'Yes' : 'No'}</span></p>
    <p><strong>You don't follow back:</strong> <span class="${isYouDontFollow ? 'status-yes' : 'status-no'}">${isYouDontFollow ? 'Yes' : 'No'}</span></p>
    ${Object.keys(extrasPresence).length > 0 ? '<p><strong>In lists:</strong> ' + Object.keys(extrasPresence).join(', ') + '</p>' : ''}
  `;

  modal.style.display = 'block';
}


/**
 * Create engagement chart
 */
function createEngagementChart(summary) {
  const ctx = document.getElementById('engagementChart').getContext('2d');

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: [
        'Mutual Followers',
        'Not Following Back',
        'You Don\'t Follow'
      ],
      datasets: [{
        data: [
          summary.mutualFollowers,
          summary.notFollowingBack,
          summary.youDontFollowBack
        ],
        backgroundColor: [
          '#31a24c',
          '#e60039',
          '#f77737'
        ],
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            font: {
              size: 14,
              weight: 'bold'
            },
            color: '#262626'
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              return context.label + ': ' + formatNumber(context.parsed) + ' (' + percentage + '%)';
            }
          }
        }
      }
    }
  });
}

/**
 * Export list to CSV
 */
async function exportToCSV(listType) {
  const lists = analyticsData.lists;
  let data = [];

  if (listType.startsWith('extra:')) {
    const key = listType.split(':')[1];
    data = (lists.extras && lists.extras[key]) || [];
  } else {
    switch (listType) {
      case 'followers':
        data = lists.followers;
        break;
      case 'following':
        data = lists.following;
        break;
      case 'mutualFollowers':
        data = lists.mutualFollowers;
        break;
      case 'notFollowingBack':
        data = lists.notFollowingBack;
        break;
      case 'youDontFollowBack':
        data = lists.youDontFollowBack;
        break;
    }
  }

  if (data.length === 0) {
    alert('No data to export');
    return;
  }

  try {
    const response = await fetch('/api/export', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: data,
        listType: listType
      })
    });

    if (!response.ok) {
      throw new Error('Export failed');
    }

    // Create blob from response
    const blob = await response.blob();

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `instagram-${listType}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

  } catch (error) {
    console.error('Export error:', error);
    alert('Failed to export CSV. Please try again.');
  }
}

/**
 * Format number with commas
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

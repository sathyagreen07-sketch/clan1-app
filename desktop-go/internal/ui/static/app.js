let state = null;
let activeNetTag = 'All';

async function api(url, method = 'GET', body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  return res.json();
}

function avatarHtml(person, cls = 'avatar-sm') {
  return `<span class="${cls}" style="background:${person.avatarBg || '#1B4D2B'}">${person.initials || 'C1'}</span>`;
}

function render() {
  if (!state) return;
  const me = state.people.find((p) => p.id === state.currentUserId) || state.people[0];
  document.getElementById('versionBadge').textContent = `v${state.appVersion}`;
  document.getElementById('selfFirstName').textContent = me ? me.name.split(' ')[0] : 'Karthik';
  document.getElementById('homeSelfAvatar').textContent = me ? me.initials : 'KT';

  const countries = new Set(state.people.map((p) => (p.country || 'India').toLowerCase()));
  const nonDmCircles = state.circles.filter((c) => !c.isDirectMessage);
  document.getElementById('statMembers').textContent = state.people.length;
  document.getElementById('statCountries').textContent = Math.max(1, countries.size);
  document.getElementById('statCircles').textContent = nonDmCircles.length;

  const evCircle = nonDmCircles.find((c) => c.isEventCircle) || state.events[state.events.length - 1];
  document.getElementById('upcomingEventCard').innerHTML = evCircle
    ? `<strong>${evCircle.name || evCircle.title}</strong><div style="color:#5C6B5E;font-size:10px;margin-top:2px;">${evCircle.description || evCircle.place}</div>`
    : 'No upcoming events';

  // Tree tiers
  const roots = state.people.filter((p) => p.generation <= 1);
  const trunk = state.people.filter((p) => p.generation === 2);
  const flowers = state.people.filter((p) => p.generation >= 3);
  const renderNode = (p) => `<div class="tree-node">${avatarHtml(p)}<strong>${p.name}</strong><small>${p.relationToCurrentUser}</small></div>`;
  document.getElementById('treeRoots').innerHTML = roots.map(renderNode).join('');
  document.getElementById('treeTrunk').innerHTML = trunk.map(renderNode).join('');
  document.getElementById('treeFlowers').innerHTML = flowers.map(renderNode).join('');

  // Network
  const q = document.getElementById('networkSearch').value.trim().toLowerCase();
  const netPeople = state.people.filter((p) => {
    const tagOk = activeNetTag === 'All' || (p.networkTags || []).includes(activeNetTag);
    const qOk = !q || p.name.toLowerCase().includes(q) || (p.relationToCurrentUser || '').toLowerCase().includes(q);
    return tagOk && qOk;
  });
  document.getElementById('networkList').innerHTML = netPeople
    .map((p) => `<div class="list-item"><div class="list-left">${avatarHtml(p, 'avatar-xs')}<div><strong>${p.name}</strong><small>${p.relationToCurrentUser} • ${p.city}, ${p.country}</small></div></div><span>💬</span></div>`)
    .join('');

  // Messages
  const dmCircles = state.circles.filter((c) => c.isDirectMessage);
  const selectEl = document.getElementById('dmCircleSelect');
  const prevSel = selectEl.value;
  selectEl.innerHTML = state.circles.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  if (prevSel) selectEl.value = prevSel;

  document.getElementById('dmList').innerHTML = (dmCircles.length ? dmCircles : nonDmCircles)
    .map((c) => {
      const msgs = state.messages.filter((m) => m.circleId === c.id);
      const last = msgs[msgs.length - 1];
      return `<div class="list-item"><div class="list-left"><span class="avatar-xs">${c.name.slice(0, 2).toUpperCase()}</span><div><strong>${c.name}</strong><small>${last ? last.text : c.description}</small></div></div><small>${last ? last.timestamp : 'Now'}</small></div>`;
    })
    .join('');

  // Feed
  document.getElementById('feedList').innerHTML = state.posts
    .map((post) => {
      const author = state.people.find((p) => p.id === post.authorId);
      return `<div class="feed-card"><strong>${author ? author.name : 'Family'}</strong> <small style="color:#5C6B5E">• ${post.createdAt}</small><p style="margin:6px 0">${post.text}</p><button class="chip-green" onclick="likePost('${post.id}')">❤️ ${(post.likes || []).length}</button></div>`;
    })
    .join('');

  // Timeline
  const sorted = [...state.events].sort((a, b) => a.year - b.year);
  document.getElementById('timelineTrack').innerHTML = sorted
    .map((ev) => {
      const person = state.people.find((p) => (ev.peopleIds || []).includes(p.id));
      return `<div class="tl-node"><span class="tl-year">${ev.year}</span><span class="tl-title">${ev.title}</span><div class="tl-box">${person ? avatarHtml(person, 'avatar-sm') : '💼'}</div><div class="tl-dot"></div></div>`;
    })
    .join('');
}

window.likePost = async (id) => {
  state = await api('/api/posts/like', 'POST', { postId: id });
  render();
};

function openModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target.id === 'modalOverlay') closeModal();
});

document.getElementById('networkSearch').addEventListener('input', render);
document.querySelectorAll('.tag-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tag-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeNetTag = btn.dataset.tag;
    render();
  });
});

document.getElementById('btnSendDm').addEventListener('click', async () => {
  const input = document.getElementById('dmInput');
  const circleId = document.getElementById('dmCircleSelect').value;
  if (!input.value.trim()) return;
  state = await api('/api/messages', 'POST', { circleId, text: input.value.trim() });
  input.value = '';
  render();
});

document.getElementById('btnCreatePost').addEventListener('click', async () => {
  const input = document.getElementById('feedInput');
  if (!input.value.trim()) return;
  state = await api('/api/posts', 'POST', { circleId: 'c-family', text: input.value.trim() });
  input.value = '';
  render();
});

const showAddMember = () => {
  openModal(`
    <h3 style="margin:0;font-family:Georgia,serif">Add Family Member</h3>
    <input id="mName" placeholder="Full Name" />
    <input id="mRel" placeholder="Relationship (Son, Daughter, Father...)" value="Son" />
    <select id="mGen">
      <option value="1">1 — Roots (Parents)</option>
      <option value="2">2 — Trunk (Children)</option>
      <option value="3" selected>3 — Flowers (Grandchildren)</option>
    </select>
    <input id="mCity" placeholder="City" value="Chennai" />
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn-outline" onclick="document.getElementById('modalOverlay').classList.add('hidden')">Cancel</button>
      <button class="btn-primary" id="saveMemberBtn">Save</button>
    </div>
  `);
  document.getElementById('saveMemberBtn').onclick = async () => {
    const name = document.getElementById('mName').value.trim();
    if (!name) return;
    state = await api('/api/members', 'POST', {
      name,
      relation: document.getElementById('mRel').value.trim(),
      generation: Number(document.getElementById('mGen').value),
      city: document.getElementById('mCity').value.trim(),
      country: 'India',
    });
    closeModal();
    render();
  };
};

document.getElementById('btnOpenAddMember').onclick = showAddMember;
document.getElementById('btnTreeAdd').onclick = showAddMember;
const btn50 = document.getElementById('btnSeed50Cousins');
if (btn50) {
  btn50.onclick = async () => {
    state = await api('/api/cousins50', 'POST');
    render();
  };
}

document.getElementById('btnAddEvent').onclick = () => {
  openModal(`
    <h3 style="margin:0;font-family:Georgia,serif">Add Timeline Event</h3>
    <input id="eTitle" placeholder="Milestone Title" />
    <input id="eYear" placeholder="Year" value="2026" />
    <input id="ePlace" placeholder="Location" value="Chennai, India" />
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn-outline" onclick="document.getElementById('modalOverlay').classList.add('hidden')">Cancel</button>
      <button class="btn-primary" id="saveEventBtn">Save</button>
    </div>
  `);
  document.getElementById('saveEventBtn').onclick = async () => {
    const title = document.getElementById('eTitle').value.trim();
    if (!title) return;
    state = await api('/api/events', 'POST', {
      title,
      year: document.getElementById('eYear').value.trim(),
      category: 'milestone',
      place: document.getElementById('ePlace').value.trim(),
    });
    closeModal();
    render();
  };
};

document.getElementById('btnUpdateSettings').onclick = () => {
  openModal(`
    <h3 style="margin:0;font-family:Georgia,serif">Vercel In-App Update Server</h3>
    <p style="margin:0;font-size:11px;color:#5C6B5E">Enter your deployed Vercel backend URL for automatic Windows EXE updates:</p>
    <input id="cfgUpdateUrl" placeholder="https://your-backend.vercel.app" value="${state?.config?.updateServerUrl || ''}" />
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn-outline" onclick="document.getElementById('modalOverlay').classList.add('hidden')">Cancel</button>
      <button class="btn-primary" id="saveCfgBtn">Save URL</button>
    </div>
  `);
  document.getElementById('saveCfgBtn').onclick = async () => {
    await api('/api/config', 'POST', {
      updateServerUrl: document.getElementById('cfgUpdateUrl').value.trim(),
    });
    state = await api('/api/state');
    closeModal();
  };
};

document.getElementById('btnCheckUpdate').onclick = async () => {
  const banner = document.getElementById('updateBanner');
  banner.classList.remove('hidden');
  banner.textContent = 'Checking Vercel update backend...';
  const res = await api('/api/update/check');
  if (res.error) {
    banner.textContent = res.error;
    return;
  }
  if (res.hasUpdate) {
    banner.innerHTML = `<span><strong>Update Available: Clan1 v${res.versionName}</strong> — ${res.releaseNotes}</span><button class="btn-primary" id="btnApplyExeUpdate">Download & Install Update</button>`;
    document.getElementById('btnApplyExeUpdate').onclick = async () => {
      banner.textContent = 'Downloading Windows EXE update and restarting...';
      await api('/api/update/apply', 'POST', {
        downloadUrl: res.downloadUrl,
        sha256: res.sha256 || '',
      });
    };
  } else {
    banner.textContent = `You are on the latest version (Clan1 v${res.currentVersion}).`;
  }
};

function updateLiveClock() {
  const el = document.getElementById('liveClock');
  if (el) {
    el.textContent = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }
}
updateLiveClock();
setInterval(updateLiveClock, 1000);

api('/api/state').then((s) => {
  state = s;
  render();
});

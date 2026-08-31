
(() => {
  const $ = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  const state = {
    screen: 'home',
    balance: 320,
    rewardTarget: 500,
    filter: 'all',
    history: [
      {icon:'✂', title:'Haircut', date:'May 24, 2026', amount:120},
      {icon:'⌁', title:'Beard Trim', date:'May 24, 2026', amount:80},
      {icon:'●', title:'Premium Pomade', date:'May 20, 2026', amount:-400},
      {icon:'%', title:'10% Off Discount', date:'May 15, 2026', amount:-200},
      {icon:'✂', title:'Haircut', date:'May 10, 2026', amount:120}
    ]
  };

  const rewards = [
    {category:'services', icon:'✂', title:'Free Haircut', desc:'Classic haircut on us.', cost:500},
    {category:'services', icon:'⌁', title:'Beard Trim', desc:'Beard trim & shape.', cost:300},
    {category:'discounts', icon:'%', title:'10% Off', desc:'10% off your next service.', cost:200},
    {category:'services', icon:'●', title:'Premium Pomade', desc:'High hold, matte finish.', cost:400}
  ];

  const screens = $$('.screen');
  const navItems = $$('.nav-item[data-go]');
  const backBtn = $('#backBtn');

  function setScreen(name){
    state.screen = name;
    screens.forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    navItems.forEach(b => b.classList.toggle('active', b.dataset.go === name));
    backBtn.hidden = name === 'home';
    window.scrollTo({top:0, behavior:'smooth'});
  }

  function renderBalance(){
    $('#balanceHome').textContent = state.balance;
    $('#balanceCard').textContent = state.balance;

    const ratio = Math.max(0, Math.min(1, state.balance / state.rewardTarget));
    const percent = ratio * 100;
    $('#progressFill').style.width = percent + '%';
    $('#progressKnob').style.left = percent + '%';
    $('#miniProgressFill').style.width = percent + '%';
    $('#progressNow').textContent = state.balance;
    $('#miniProgressNow').textContent = state.balance;
    $('#pointsToGo').textContent = Math.max(0, state.rewardTarget - state.balance);
  }

  function renderRewards(){
    const list = $('#rewardList');
    list.innerHTML = '';
    const visible = rewards.filter(r => state.filter === 'all' || r.category === state.filter);
    visible.forEach((r) => {
      const row = document.createElement('article');
      row.className = 'reward-row';

      const thumb = document.createElement('div');
      thumb.className = 'reward-thumb';
      thumb.textContent = r.icon;

      const info = document.createElement('div');
      info.className = 'reward-info';
      info.innerHTML = `<strong>${r.title}</strong><p>${r.desc}</p><span class="reward-cost">${r.cost} POINTS</span>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'redeem-btn';
      btn.textContent = state.balance >= r.cost ? 'Redeem' : 'Locked';
      btn.disabled = state.balance < r.cost;
      btn.addEventListener('click', () => redeem(r));

      row.append(thumb, info, btn);
      list.appendChild(row);
    });
  }

  function redeem(reward){
    if(state.balance < reward.cost) return;
    state.balance -= reward.cost;
    state.history.unshift({
      icon: reward.icon,
      title: reward.title,
      date: 'Just now',
      amount: -reward.cost
    });
    renderAll();
    toast(`${reward.title} activated`);
  }

  function renderHistory(){
    const list = $('#historyList');
    list.innerHTML = '';
    state.history.forEach(item => {
      const row = document.createElement('div');
      row.className = 'history-row';
      row.innerHTML = `
        <span class="history-icon">${item.icon}</span>
        <span class="history-copy"><strong>${item.title}</strong><small>${item.date}</small></span>
        <span class="history-amount">${item.amount > 0 ? '+' : ''}${item.amount}</span>
      `;
      list.appendChild(row);
    });
  }

  function renderQR(){
    const qr = $('#qr');
    const cells = 121;
    const seed = [1,1,1,1,0,1,0,1,1,1,1,1,0,0,1,0,0,1,0,0,1,0,1,1,1,0,1,1,0,1,1,0,1,0,0,1,0,1,1,1,1,0,1,1,0,1,0,1,1,0,0,1,0,1,1,0,0,1,0,1,1,1,0,1,0,0,1,1,0,1,0,1,0,1,1,1,1,0,0,1,0,1,0,1,0,1,1,1,0,1,1,0,0,1,0,1,0,1,1,1,1,0,1,0,0,1,1,1,1,0,0,1,1,0,1,1,0,1,1,1,1];
    qr.innerHTML = '';
    for(let i=0;i<cells;i++){
      const dot = document.createElement('i');
      if(!seed[i % seed.length]) dot.className = 'off';
      qr.appendChild(dot);
    }
  }

  function renderAll(){
    renderBalance();
    renderRewards();
    renderHistory();
  }

  function toast(message){
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  const modal = $('#modalBackdrop');
  const modalTitle = $('#modalTitle');
  const modalText = $('#modalText');
  const modalEyebrow = $('#modalEyebrow');
  const modalAction = $('#modalAction');

  function showModal({eyebrow='info', title, text, action='Got it', onAction}){
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalText.textContent = text;
    modalAction.textContent = action;
    modal.hidden = false;
    modalAction.onclick = () => {
      modal.hidden = true;
      if(onAction) onAction();
    };
  }

  function closeModal(){ modal.hidden = true; }

  $$('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      const go = btn.dataset.go;
      if(go) setScreen(go);
    });
  });

  backBtn.addEventListener('click', () => setScreen('home'));
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if(e.target === modal) closeModal(); });

  $('#notifyBtn').addEventListener('click', () => toast('No new notifications'));

  $('#bookBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'booking',
      title:'Book your visit',
      text:'This demo can open a barber and time selection flow. The button is wired and ready for integration with a real booking API.',
      action:'Simulate booking',
      onAction: () => {
        state.balance += 120;
        state.history.unshift({icon:'✂', title:'Demo visit', date:'Just now', amount:120});
        renderAll();
        toast('+120 points added');
      }
    });
  });

  $('#earnInfoBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'bonus rules',
      title:'How to earn points',
      text:'Earn points for paid services, selected products and club activities. In this demo, booking a simulated visit adds 120 points.'
    });
  });

  $('#profileBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'profile',
      title:'John Doe',
      text:'Silver member · Member ID BRC-7X9M-P2K8. Profile editing can be connected later.'
    });
  });

  $$('.seg').forEach(btn => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      $$('.seg').forEach(x => x.classList.toggle('active', x === btn));
      renderRewards();
    });
  });

  renderQR();
  renderAll();
})();

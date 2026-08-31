
(() => {
  const $ = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  const state = {
    screen: 'home',
    balance: 320,
    rewardTarget: 500,
    filter: 'all',
    history: [
      {icon:'✂', title:'Стрижка', date:'24 мая 2026', amount:120},
      {icon:'⌁', title:'Оформление бороды', date:'24 мая 2026', amount:80},
      {icon:'●', title:'Премиальная помада', date:'20 мая 2026', amount:-400},
      {icon:'%', title:'Скидка 10%', date:'15 мая 2026', amount:-200},
      {icon:'✂', title:'Стрижка', date:'10 мая 2026', amount:120}
    ]
  };

  const rewards = [
    {category:'services', icon:'✂', title:'Бесплатная стрижка', desc:'Классическая стрижка за бонусы.', cost:500},
    {category:'services', icon:'⌁', title:'Оформление бороды', desc:'Коррекция формы и оформление бороды.', cost:300},
    {category:'discounts', icon:'%', title:'Скидка 10%', desc:'Скидка 10% на следующую услугу.', cost:200},
    {category:'services', icon:'●', title:'Премиальная помада', desc:'Сильная фиксация и матовый эффект.', cost:400}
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
      info.innerHTML = `<strong>${r.title}</strong><p>${r.desc}</p><span class="reward-cost">${r.cost} БОНУСОВ</span>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'redeem-btn';
      btn.textContent = state.balance >= r.cost ? 'Получить' : 'Недоступно';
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
      date: 'Только что',
      amount: -reward.cost
    });
    renderAll();
    toast(`Награда «${reward.title}» активирована`);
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

  function showModal({eyebrow='информация', title, text, action='Понятно', onAction}){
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

  $('#notifyBtn').addEventListener('click', () => toast('Новых уведомлений нет'));

  $('#bookBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'запись',
      title:'Записаться в барбершоп',
      text:'Здесь можно открыть выбор барбера, услуги, даты и времени. Кнопка уже работает в демо и готова к подключению реальной системы записи.',
      action:'Демо-запись',
      onAction: () => {
        state.balance += 120;
        state.history.unshift({icon:'✂', title:'Демо-визит', date:'Только что', amount:120});
        renderAll();
        toast('+120 бонусов начислено');
      }
    });
  });

  $('#earnInfoBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'правила бонусов',
      title:'Как получать бонусы',
      text:'Получайте бонусы за оплаченные услуги, отдельные товары и участие в программе лояльности. В демо-режиме запись на визит начисляет 120 бонусов.'
    });
  });

  $('#profileBtn').addEventListener('click', () => {
    showModal({
      eyebrow:'профиль',
      title:'Иван Иванов',
      text:'Серебряный уровень · Номер участника BRC-7X9M-P2K8. Редактирование профиля можно подключить позже.'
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

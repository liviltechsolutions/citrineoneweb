(() => {
  const root = document.querySelector('[data-calendar]');
  if (!root) return;
  const monthLabel = root.querySelector('[data-calendar-month]');
  const grid = root.querySelector('[data-calendar-grid]');
  const eventsRegion = root.querySelector('[data-calendar-events]');
  const empty = root.querySelector('[data-calendar-empty]');
  const dialog = root.parentElement.querySelector('[data-calendar-dialog]');
  const dialogDate = dialog.querySelector('[data-dialog-date]');
  const dialogEvents = dialog.querySelector('[data-dialog-events]');
  const dialogClose = dialog.querySelector('[data-dialog-close]');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let shownYear = today.getFullYear();
  let shownMonth = today.getMonth();
  let selectedDate = toKey(today);
  let events = [];

  function toKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }
  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
  function safeLink(value) {
    const raw = String(value || '').trim();
    if (!raw || /^(nil|none|n\/a)$/i.test(raw)) return '';
    try {
      const url = new URL(raw, window.location.href);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }
  function imageUrl(value) {
    if (!value) return '';
    if (typeof window.citrineImageUrl === 'function') return window.citrineImageUrl(value);
    return safeLink(value);
  }
  function eventsOn(dateKey) {
    return events.filter(event => event.date === dateKey);
  }
  function renderDetails() {
    eventsRegion.replaceChildren();
    const daily = eventsOn(selectedDate);
    if (daily.length) {
      empty.hidden = true;
      return;
    }
    empty.textContent = events.length ? 'No events are scheduled for this date. Select a date with an event to see its details.' : (empty.dataset.defaultMessage || empty.textContent);
    empty.hidden = false;
  }
  function openDateEvents(dateKey) {
    const daily = eventsOn(dateKey);
    if (!daily.length) return;
    const selected = parseDate(dateKey);
    dialogDate.textContent = selected.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    dialogEvents.innerHTML = daily.map(event => {
      const photo = imageUrl(event.image);
      const time = [event.startTime, event.endTime ? `- ${event.endTime}` : ''].filter(Boolean).join(' ');
      const venue = event.location ? `<p class="calendar-modal-meta"><strong>Venue</strong> ${escapeHtml(event.location)}</p>` : '';
      const speaker = event.speaker ? `<p class="calendar-modal-meta"><strong>Speaker</strong> ${escapeHtml(event.speaker)}</p>` : '';
      const description = event.description ? `<p class="calendar-modal-description">${escapeHtml(event.description)}</p>` : '';
      const link = safeLink(event.link);
      return `<article class="calendar-modal-event">${photo ? `<figure class="calendar-modal-image"><img src="${escapeHtml(photo)}" alt="${escapeHtml(event.imageAlt || event.title || 'Event photo')}" loading="lazy"></figure>` : ''}<div class="calendar-modal-copy"><p class="calendar-event-date">${escapeHtml(event.category || 'PROGRAMME')}</p><h3>${escapeHtml(event.title || 'Untitled event')}</h3>${time ? `<p class="calendar-modal-meta"><strong>Time</strong> ${escapeHtml(time)}</p>` : ''}${venue}${speaker}${description}${link ? `<a class="text-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(event.linkLabel || 'More details')} <span aria-hidden="true">&rarr;</span></a>` : ''}</div></article>`;
    }).join('');
    if (!dialog.open) dialog.showModal();
  }
  function render() {
    monthLabel.textContent = new Date(shownYear, shownMonth, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    grid.innerHTML = '';
    const first = new Date(shownYear, shownMonth, 1);
    const offset = (first.getDay() + 6) % 7;
    const days = new Date(shownYear, shownMonth + 1, 0).getDate();
    for (let cell = 0; cell < 42; cell += 1) {
      const day = cell - offset + 1;
      if (day < 1 || day > days) {
        const spacer = document.createElement('span');
        spacer.className = 'calendar-day-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        grid.append(spacer);
        continue;
      }
      const key = `${shownYear}-${String(shownMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dateEvents = eventsOn(key);
      const names = dateEvents.map(event => event.title || 'Untitled event');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.innerHTML = `<span class="calendar-day-number">${day}</span>${dateEvents.slice(0, 2).map(event => `<span class="calendar-day-event-title">${escapeHtml(event.title || 'Untitled event')}</span>`).join('')}${dateEvents.length > 2 ? `<span class="calendar-day-more">+${dateEvents.length - 2} more</span>` : ''}`;
      button.setAttribute('aria-label', `${new Date(shownYear, shownMonth, day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${names.length ? `, events: ${names.join(', ')}` : ''}`);
      if (key === toKey(today)) button.classList.add('is-today');
      if (key === selectedDate) button.classList.add('is-selected');
      if (dateEvents.length) button.classList.add('has-event');
      button.addEventListener('click', () => {
        selectedDate = key;
        root.querySelector('[data-calendar-selection]').setAttribute('aria-label', `Events for ${new Date(shownYear, shownMonth, day).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`);
        render();
        renderDetails();
        if (dateEvents.length) openDateEvents(key);
      });
      grid.append(button);
    }
    root.querySelector('[data-calendar-prev]').disabled = shownYear < today.getFullYear() || (shownYear === today.getFullYear() && shownMonth <= today.getMonth());
  }
  dialogClose.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  root.querySelector('[data-calendar-prev]').addEventListener('click', () => {
    if (shownMonth === 0) { shownYear -= 1; shownMonth = 11; } else shownMonth -= 1;
    selectedDate = toKey(new Date(shownYear, shownMonth, 1));
    render(); renderDetails();
  });
  root.querySelector('[data-calendar-next]').addEventListener('click', () => {
    if (shownMonth === 11) { shownYear += 1; shownMonth = 0; } else shownMonth += 1;
    selectedDate = toKey(new Date(shownYear, shownMonth, 1));
    render(); renderDetails();
  });
  function setData(data) {
    events = (Array.isArray(data?.events) ? data.events : []).filter(event => { const date = parseDate(event.date); return date && date >= today; }).sort((a, b) => a.date.localeCompare(b.date));
    if (data?.emptyMessage) { empty.dataset.defaultMessage = data.emptyMessage; empty.textContent = data.emptyMessage; }
    render(); renderDetails();
  }
  window.citrineCalendar = { setData };
  window.addEventListener('citrine:calendar-data', event => setData(event.detail));
  render();
  renderDetails();
  if (window.__citrineCalendarData) setData(window.__citrineCalendarData);
})();
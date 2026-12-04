(() => {
  const root = document.querySelector('[data-calendar]');
  if (!root) return;
  const monthLabel = root.querySelector('[data-calendar-month]');
  const grid = root.querySelector('[data-calendar-grid]');
  const eventsRegion = root.querySelector('[data-calendar-events]');
  const empty = root.querySelector('[data-calendar-empty]');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let shownYear = today.getFullYear();
  let shownMonth = today.getMonth();
  let selectedDate = toKey(today);
  let events = [];
  let selectedEvent = null;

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
    try {
      const url = new URL(value, window.location.href);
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
    const daily = eventsOn(selectedDate);
    eventsRegion.innerHTML = '';
    selectedEvent = null;
    if (!daily.length) {
      empty.textContent = events.length ? 'No events are scheduled for this date. Select a marked date to explore an upcoming event.' : (empty.dataset.defaultMessage || empty.textContent);
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    daily.forEach((event, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-event';
      button.setAttribute('aria-expanded', 'false');
      const time = [event.startTime, event.endTime ? `- ${event.endTime}` : ''].filter(Boolean).join(' ');
      button.innerHTML = `<span class="calendar-event-date">${escapeHtml(event.category || 'PROGRAMME')}</span><strong>${escapeHtml(event.title || 'Untitled event')}</strong><span class="calendar-event-meta">${escapeHtml(time)}${time && event.location ? ' | ' : ''}${escapeHtml(event.location || '')}</span>`;
      const details = document.createElement('div');
      details.className = 'calendar-event-details';
      details.hidden = true;
      const image = imageUrl(event.image);
      const speaker = event.speaker ? `<p class="calendar-event-speaker"><strong>Speaker</strong> ${escapeHtml(event.speaker)}</p>` : '';
      const description = event.description ? `<p>${escapeHtml(event.description)}</p>` : '';
      const link = safeLink(event.link);
      details.innerHTML = `${image ? `<figure class="calendar-event-image"><img src="${escapeHtml(image)}" alt="${escapeHtml(event.imageAlt || event.title || 'Event photo')}" loading="lazy"></figure>` : ''}${speaker}${description}${link ? `<a class="text-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(event.linkLabel || 'More details')} <span aria-hidden="true">&rarr;</span></a>` : ''}`;
      button.addEventListener('click', () => {
        const opening = details.hidden;
        eventsRegion.querySelectorAll('.calendar-event-details').forEach(panel => { panel.hidden = true; });
        eventsRegion.querySelectorAll('.calendar-event').forEach(item => item.setAttribute('aria-expanded', 'false'));
        details.hidden = !opening;
        button.setAttribute('aria-expanded', String(opening));
        selectedEvent = opening ? index : null;
      });
      eventsRegion.append(button, details);
    });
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
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.textContent = String(day);
      button.setAttribute('aria-label', `${new Date(shownYear, shownMonth, day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${dateEvents.length ? `, ${dateEvents.length} event${dateEvents.length > 1 ? 's' : ''}` : ''}`);
      if (key === toKey(today)) button.classList.add('is-today');
      if (key === selectedDate) button.classList.add('is-selected');
      if (dateEvents.length) {
        button.classList.add('has-event');
        button.title = dateEvents.map(event => event.title).join(', ');
      }
      button.addEventListener('click', () => {
        selectedDate = key;
        const selected = new Date(shownYear, shownMonth, day);
        root.querySelector('[data-calendar-selection]').setAttribute('aria-label', `Events for ${selected.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`);
        render();
        renderDetails();
      });
      grid.append(button);
    }
    root.querySelector('[data-calendar-prev]').disabled = shownYear < today.getFullYear() || (shownYear === today.getFullYear() && shownMonth <= today.getMonth());
  }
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
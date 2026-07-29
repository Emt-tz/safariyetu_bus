/* =============================================================================
 * Frester Bus — custom booking flow on the SafariPlus v2 REST API.
 *
 * Replaces the deprecated v1 shadow-DOM widget with our own navy/gold UI.
 * Flow:  Tafuta (search) → Viti (seats) → Abiria (passengers) → Malipo (payment)
 *
 * API contract: https://demo.safariyetu.com/safariplus/v2/docs (OpenAPI 3.0)
 * ============================================================================= */
(function () {
  'use strict';

  // ---- Config (swap API_BASE/OPERATOR_ID for production; add API_KEY when issued) ----
  var CONFIG = {
    API_BASE: 'https://demo.safariyetu.com/safariplus/v2',
    OPERATOR_ID: '9500021',   // '' = search all operators
    API_KEY: '',              // optional X-API-Key (anonymous allowed in transitional mode)
    CURRENCY_FALLBACK: 'TZS'
  };

  // ---- Module state ----
  var S = {
    active: false,
    query: null,        // { origin, destination, date, passengers }
    results: [],
    selected: null,     // chosen SearchItem
    seats: [],          // chosen seat labels
    passengers: [],     // [{ firstName, lastName, ageGroup, sex }]
    contact: { name: '', phone: '', email: '' },
    trip: null,         // created Trip
    pollTimer: null,
    countdownTimer: null
  };

  var root, sectionEl, mainEl, footerEl;

  // ---------------------------------------------------------------- utilities
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(amount, currency) {
    var n = Number(amount);
    var cur = currency || CONFIG.CURRENCY_FALLBACK;
    if (isNaN(n)) return esc(amount) + ' ' + esc(cur);
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' ' + esc(cur);
  }

  function icons() { if (window.lucide) window.lucide.createIcons(); }

  function addDays(iso, n) {
    // Build from local date parts and format locally — avoid toISOString(), which
    // shifts the day in positive-offset timezones (e.g. Tanzania UTC+3).
    var p = iso.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + n);
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function prettyDate(iso) {
    try {
      return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    } catch (e) { return iso; }
  }

  function todayLocal() {
    var now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  }

  // ---------------------------------------------------------------- API layer
  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Accept': 'application/json' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (CONFIG.API_KEY) headers['X-API-Key'] = CONFIG.API_KEY;
    return fetch(CONFIG.API_BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      var ct = res.headers.get('content-type') || '';
      var parse = ct.indexOf('json') !== -1 ? res.json() : res.text();
      return parse.then(function (data) {
        if (!res.ok) {
          var msg = (data && (data.detail || data.title)) || ('HTTP ' + res.status);
          var err = new Error(msg); err.status = res.status; err.body = data;
          throw err;
        }
        return data;
      });
    });
  }

  function qs(params) {
    return Object.keys(params)
      .filter(function (k) { return params[k] !== '' && params[k] != null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
      .join('&');
  }

  // ---------------------------------------------------------------- view chrome
  function show() {
    S.active = true;
    document.body.classList.add('booking-active');
    mainEl.style.display = 'none';
    footerEl.style.display = 'none';
    sectionEl.classList.remove('hidden');
    sectionEl.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function close() {
    S.active = false;
    clearTimers();
    document.body.classList.remove('booking-active');
    sectionEl.classList.add('hidden');
    sectionEl.style.display = 'none';
    mainEl.style.display = 'block';
    footerEl.style.display = 'block';
    root.innerHTML = '';
  }

  function clearTimers() {
    if (S.pollTimer) { clearInterval(S.pollTimer); S.pollTimer = null; }
    if (S.countdownTimer) { clearInterval(S.countdownTimer); S.countdownTimer = null; }
  }

  var STEPS = ['Tafuta', 'Viti', 'Abiria', 'Malipo'];
  function shell(stepIdx, bodyHtml) {
    var steps = STEPS.map(function (label, i) {
      var state = i < stepIdx ? 'done' : (i === stepIdx ? 'current' : 'future');
      var circle = state === 'future'
        ? 'bg-white border-slate-300 text-slate-400'
        : 'bg-govBlue border-govBlue text-white';
      var line = i === 0 ? '' :
        '<span class="h-px w-6 sm:w-10 ' + (i <= stepIdx ? 'bg-govBlue' : 'bg-slate-300') + '"></span>';
      return line +
        '<span class="flex items-center gap-1.5">' +
          '<span class="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold ' + circle + '">' + (i + 1) + '</span>' +
          '<span class="hidden sm:inline text-xs font-bold uppercase tracking-wide ' + (i === stepIdx ? 'text-govBlue' : 'text-slate-500') + '">' + label + '</span>' +
        '</span>';
    }).join('');

    root.innerHTML =
      '<div class="mb-6 flex items-center justify-between gap-3 flex-wrap">' +
        '<button type="button" data-bf="back" class="inline-flex items-center gap-2 text-sm font-bold text-govBlue hover:text-govBlueDark active:scale-95 transition">' +
          '<i data-lucide="arrow-left" class="w-5 h-5"></i> Rudi</button>' +
        '<div class="flex items-center gap-1.5 sm:gap-2">' + steps + '</div>' +
      '</div>' + bodyHtml;

    var back = root.querySelector('[data-bf="back"]');
    if (back) back.addEventListener('click', onBack);
    icons();
  }

  function spinner(label) {
    return '<div class="flex flex-col items-center justify-center py-24 text-center">' +
      '<i data-lucide="loader-circle" class="bf-spin w-10 h-10 text-govBlue"></i>' +
      '<p class="mt-4 font-medium text-slate-600">' + esc(label || 'Inapakia…') + '</p></div>';
  }

  function errorBox(msg) {
    return '<div class="bg-white border border-slate-200 rounded-card shadow-card p-8 text-center">' +
      '<span class="inline-flex h-14 w-14 items-center justify-center rounded-btn bg-govGold/15 text-govGoldDark mb-4"><i data-lucide="triangle-alert" class="w-7 h-7"></i></span>' +
      '<h3 class="font-display text-xl font-bold text-textDark mb-1">Samahani, kuna hitilafu</h3>' +
      '<p class="text-slate-600 font-medium">' + esc(msg) + '</p></div>';
  }

  function onBack() {
    // Screen-aware back: seats→results, passengers→seats, payment→passengers, results→home
    var stage = root.getAttribute('data-stage');
    if (stage === 'seats') renderResults();
    else if (stage === 'passengers') renderSeats();
    else if (stage === 'payment') renderPassengers();
    else close();
  }

  // ---------------------------------------------------------------- 1. SEARCH / RESULTS
  function start(query) {
    S.query = { origin: query.origin, destination: query.destination, date: query.date, passengers: query.passengers || 1 };
    S.selected = null; S.seats = []; S.passengers = []; S.trip = null;
    show();
    renderResults();
  }

  function renderResults() {
    root.setAttribute('data-stage', 'results');
    shell(0, spinner('Inatafuta mabasi…'));

    var params = {
      origin: S.query.origin,
      destination: S.query.destination,
      departureDate: S.query.date,
      passengersCount: S.query.passengers,
      operatorId: CONFIG.OPERATOR_ID,
      limit: 20
    };

    api('/searches?' + qs(params)).then(function (page) {
      S.results = (page && page.items) || [];
      var head =
        '<div class="mb-5">' +
          '<h2 class="font-display text-2xl md:text-3xl font-bold text-textDark">' + esc(S.query.origin) + ' <span class="text-govGold">→</span> ' + esc(S.query.destination) + '</h2>' +
          '<div class="mt-3 flex items-center gap-3">' +
            '<button type="button" data-bf="prev-day" class="flex h-10 w-10 items-center justify-center rounded-btn bg-white border border-slate-300 text-govBlue hover:border-govBlue active:scale-95 transition"><i data-lucide="chevron-left" class="w-5 h-5"></i></button>' +
            '<span class="font-bold text-slate-700 min-w-[7rem] text-center">' + esc(prettyDate(S.query.date)) + '</span>' +
            '<button type="button" data-bf="next-day" class="flex h-10 w-10 items-center justify-center rounded-btn bg-white border border-slate-300 text-govBlue hover:border-govBlue active:scale-95 transition"><i data-lucide="chevron-right" class="w-5 h-5"></i></button>' +
            '<span class="ml-auto text-sm font-semibold text-slate-500">' + S.results.length + ' basi</span>' +
          '</div>' +
        '</div>';

      var body;
      if (!S.results.length) {
        body =
          '<div class="bg-white border border-slate-200 rounded-card shadow-card p-10 text-center">' +
            '<span class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-govBlue/5 text-govBlue mb-4"><i data-lucide="bus-front" class="w-8 h-8"></i></span>' +
            '<h3 class="font-display text-xl font-bold text-textDark mb-1">Hakuna basi lililopatikana</h3>' +
            '<p class="text-slate-600 font-medium">Jaribu tarehe nyingine kwa vitufe vya mishale hapo juu.</p>' +
          '</div>';
      } else {
        body = '<div class="space-y-4">' + S.results.map(resultCard).join('') + '</div>';
      }

      shell(0, head + body);
      wireResults();
    }).catch(function (e) {
      shell(0, errorBox(e.message)); wireResults();
    });
  }

  function resultCard(item, i) {
    var dep = (item.origin && (item.origin.departureTime || '')) || '';
    var arr = (item.destination && (item.destination.arrivalTime || '')) || '';
    var seatsLeft = item.availableSeatsCount != null ? item.availableSeatsCount : '';
    return '' +
      '<div class="bg-white border border-slate-200 rounded-card shadow-card p-5 hover:shadow-lift transition-shadow">' +
        '<div class="flex items-start justify-between gap-4 flex-wrap">' +
          '<div>' +
            '<h3 class="font-display text-xl font-bold text-textDark leading-tight">' + esc(item.operatorName || 'Operator') + '</h3>' +
            '<p class="text-sm font-semibold text-slate-500">' + esc(item.safariName || '') + (item.serviceClassName ? ' · ' + esc(item.serviceClassName) : '') + '</p>' +
          '</div>' +
          '<div class="text-right">' +
            '<p class="font-display text-xl font-extrabold text-govBlue">' + money(item.fareAmount, item.currencyCode) + '</p>' +
            (seatsLeft !== '' ? '<p class="text-xs font-bold text-slate-500 mt-0.5">' + seatsLeft + ' viti</p>' : '') +
          '</div>' +
        '</div>' +
        '<div class="mt-4 flex items-center gap-3 text-sm">' +
          '<span class="font-bold text-slate-800">' + esc(dep || '—') + '</span>' +
          '<span class="flex-grow border-t border-dashed border-slate-300"></span>' +
          '<i data-lucide="bus" class="w-4 h-4 text-govGold"></i>' +
          '<span class="flex-grow border-t border-dashed border-slate-300"></span>' +
          '<span class="font-bold text-slate-800">' + esc(arr || '—') + '</span>' +
        '</div>' +
        '<button type="button" data-bf="choose" data-idx="' + i + '" class="mt-4 w-full inline-flex items-center justify-center gap-2 bg-govBlue text-white font-bold py-2.5 rounded-btn hover:bg-govBlueDark active:scale-95 transition-all">' +
          'Chagua Basi <i data-lucide="arrow-right" class="w-4 h-4"></i></button>' +
      '</div>';
  }

  function wireResults() {
    var prev = root.querySelector('[data-bf="prev-day"]');
    var next = root.querySelector('[data-bf="next-day"]');
    if (prev) prev.addEventListener('click', function () {
      var d = addDays(S.query.date, -1);
      if (d < todayLocal()) return; // don't page into the past
      S.query.date = d; renderResults();
    });
    if (next) next.addEventListener('click', function () { S.query.date = addDays(S.query.date, 1); renderResults(); });
    root.querySelectorAll('[data-bf="choose"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.selected = S.results[parseInt(btn.getAttribute('data-idx'), 10)];
        S.seats = [];
        renderSeats();
      });
    });
    icons();
  }

  // ---------------------------------------------------------------- 2. SEATS
  function renderSeats() {
    root.setAttribute('data-stage', 'seats');
    var item = S.selected;
    var seats = (item && item.seats) || [];
    var need = S.query.passengers;

    var grid = '';
    if (seats.length) {
      var maxRow = 0, maxCol = 0;
      seats.forEach(function (s) { maxRow = Math.max(maxRow, s.rowIndex || 0); maxCol = Math.max(maxCol, s.columnIndex || 0); });
      grid = '<div class="bf-seatmap" style="grid-template-columns: repeat(' + (maxCol + 1) + ', 44px);">' +
        seats.map(function (s) {
          var cls = 'bf-seat' + (!s.available ? ' bf-seat--taken' : '');
          return '<button type="button" class="' + cls + '" data-seat="' + esc(s.label) + '" ' +
            'style="grid-row:' + ((s.rowIndex || 0) + 1) + ';grid-column:' + ((s.columnIndex || 0) + 1) + ';" ' +
            (s.available ? '' : 'disabled') + '>' + esc(s.label) + '</button>';
        }).join('') + '</div>';
    } else {
      grid = '<p class="text-slate-600 font-medium">Ramani ya viti haipatikani kwa basi hili. Endelea kuchagua idadi ya viti.</p>';
    }

    var legend =
      '<div class="flex items-center gap-5 text-xs font-semibold text-slate-600 mb-5">' +
        '<span class="flex items-center gap-2"><span class="bf-seat" style="width:20px;height:20px;"></span> Kinapatikana</span>' +
        '<span class="flex items-center gap-2"><span class="bf-seat bf-seat--selected" style="width:20px;height:20px;box-shadow:none;"></span> Umechagua</span>' +
        '<span class="flex items-center gap-2"><span class="bf-seat bf-seat--taken" style="width:20px;height:20px;"></span> Kimechukuliwa</span>' +
      '</div>';

    shell(1,
      '<h2 class="font-display text-2xl font-bold text-textDark mb-1">Chagua Viti</h2>' +
      '<p class="text-slate-600 font-medium mb-5">Chagua viti <strong>' + need + '</strong> kwa safari ya ' + esc(item.operatorName || '') + '.</p>' +
      legend +
      '<div class="bg-white border border-slate-200 rounded-card shadow-card p-6 overflow-x-auto">' + grid + '</div>' +
      '<div class="mt-6 flex items-center justify-between gap-4 flex-wrap">' +
        '<p class="font-semibold text-slate-700">Umechagua: <span data-bf="seat-summary" class="text-govBlue">—</span></p>' +
        '<button type="button" data-bf="to-passengers" class="inline-flex items-center gap-2 bg-govBlue text-white font-bold py-3 px-6 rounded-btn opacity-50 pointer-events-none hover:bg-govBlueDark active:scale-95 transition-all">' +
          'Endelea <i data-lucide="arrow-right" class="w-4 h-4"></i></button>' +
      '</div>');

    var summary = root.querySelector('[data-bf="seat-summary"]');
    var cont = root.querySelector('[data-bf="to-passengers"]');
    function refresh() {
      summary.textContent = S.seats.length ? S.seats.join(', ') : '—';
      var ready = S.seats.length === need;
      cont.classList.toggle('opacity-50', !ready);
      cont.classList.toggle('pointer-events-none', !ready);
    }
    root.querySelectorAll('.bf-seat[data-seat]').forEach(function (btn) {
      if (btn.disabled) return;
      btn.addEventListener('click', function () {
        var label = btn.getAttribute('data-seat');
        var idx = S.seats.indexOf(label);
        if (idx !== -1) { S.seats.splice(idx, 1); btn.classList.remove('bf-seat--selected'); }
        else if (S.seats.length < need) { S.seats.push(label); btn.classList.add('bf-seat--selected'); }
        refresh();
      });
    });
    if (cont) cont.addEventListener('click', function () { if (S.seats.length === need) renderPassengers(); });
    refresh();
  }

  // ---------------------------------------------------------------- 3. PASSENGERS
  function renderPassengers() {
    root.setAttribute('data-stage', 'passengers');
    var need = S.query.passengers;
    var forms = '';
    for (var i = 0; i < need; i++) {
      var seat = S.seats[i] ? ('Kiti ' + esc(S.seats[i])) : ('Abiria ' + (i + 1));
      forms +=
        '<div class="bg-white border border-slate-200 rounded-card shadow-card p-6">' +
          '<div class="flex items-center gap-2 mb-4"><span class="flex h-7 w-7 items-center justify-center rounded-btn bg-govBlue text-white text-xs font-bold">' + (i + 1) + '</span>' +
            '<h3 class="font-bold text-textDark">' + seat + '</h3></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
            field('p' + i + '_first', 'Jina la Kwanza', 'text', 'Lorem') +
            field('p' + i + '_last', 'Jina la Ukoo', 'text', 'Ipsum') +
            radioRow('p' + i + '_age', 'Rika', [['adult', 'Mtu Mzima'], ['child', 'Mtoto']]) +
            radioRow('p' + i + '_sex', 'Jinsia', [['male', 'Mwanamume'], ['female', 'Mwanamke']]) +
          '</div>' +
        '</div>';
    }

    shell(2,
      '<h2 class="font-display text-2xl font-bold text-textDark mb-1">Taarifa za Abiria</h2>' +
      '<p class="text-slate-600 font-medium mb-5">Jaza majina ya abiria na mawasiliano ya kupokea tiketi.</p>' +
      '<div class="space-y-4">' + forms + '</div>' +
      '<div class="bg-white border border-slate-200 rounded-card shadow-card p-6 mt-4">' +
        '<h3 class="font-bold text-govBlue mb-4">Mawasiliano</h3>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          field('c_name', 'Jina Kamili', 'text', 'Lorem Ipsum') +
          field('c_phone', 'Namba ya Simu', 'tel', '0700 000 000') +
          field('c_email', 'Barua Pepe', 'email', 'lorem@example.com') +
        '</div>' +
      '</div>' +
      '<div class="mt-6 flex justify-end"><button type="button" data-bf="to-payment" class="inline-flex items-center gap-2 bg-govBlue text-white font-bold py-3 px-6 rounded-btn hover:bg-govBlueDark active:scale-95 transition-all">Endelea Kulipa <i data-lucide="arrow-right" class="w-4 h-4"></i></button></div>');

    root.querySelector('[data-bf="to-payment"]').addEventListener('click', submitPassengers);
    icons();
  }

  function field(id, label, type, placeholder) {
    return '<div class="flex flex-col">' +
      '<label for="' + id + '" class="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">' + esc(label) + '</label>' +
      '<input id="' + id + '" type="' + type + '" placeholder="' + esc(placeholder) + '" ' +
        'class="bg-white border border-slate-300 rounded-btn p-3 text-textDark outline-none transition-all focus:border-govBlue focus:ring-2 focus:ring-govBlue/20"></div>';
  }

  function radioRow(name, label, opts) {
    var choices = opts.map(function (o, i) {
      return '<label class="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">' +
        '<input type="radio" name="' + name + '" value="' + o[0] + '"' + (i === 0 ? ' checked' : '') + ' style="accent-color:#AE0E0E"> ' + esc(o[1]) + '</label>';
    }).join('');
    return '<div class="flex flex-col"><span class="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">' + esc(label) + '</span>' +
      '<div class="flex items-center gap-5 py-2">' + choices + '</div></div>';
  }

  function submitPassengers() {
    var need = S.query.passengers;
    S.passengers = [];
    for (var i = 0; i < need; i++) {
      var first = ($('p' + i + '_first').value || '').trim();
      var last = ($('p' + i + '_last').value || '').trim();
      if (!first || !last) { alert('Tafadhali jaza majina ya abiria wote.'); return; }
      S.passengers.push({
        index: i,
        firstName: first,
        lastName: last,
        seatLabel: S.seats[i] || '',
        ageGroup: (root.querySelector('input[name="p' + i + '_age"]:checked') || {}).value || 'adult',
        sex: (root.querySelector('input[name="p' + i + '_sex"]:checked') || {}).value || 'male'
      });
    }
    S.contact = {
      name: ($('c_name').value || '').trim(),
      phone: ($('c_phone').value || '').trim(),
      email: ($('c_email').value || '').trim()
    };
    if (!S.contact.phone) { alert('Tafadhali jaza namba ya simu ya mawasiliano.'); return; }
    createTripThenPay();
  }

  // ---------------------------------------------------------------- create trip + payment
  function createTripThenPay() {
    root.setAttribute('data-stage', 'payment');
    shell(3, spinner('Inatengeneza tiketi…'));

    var item = S.selected;
    var body = {
      contactName: S.contact.name,
      contactPhone: S.contact.phone,
      contactEmail: S.contact.email,
      passengersCount: S.query.passengers,
      passengers: S.passengers.map(function (p) {
        return { index: p.index, firstName: p.firstName, lastName: p.lastName, phone: S.contact.phone, ageGroup: p.ageGroup, sex: p.sex };
      }),
      segments: [{
        safariId: item.safariId,
        originId: item.origin && item.origin.id,
        destinationId: item.destination && item.destination.id,
        serviceClassId: item.serviceClassId,
        fareQuoteId: item.fareQuoteId,
        passengers: S.passengers.map(function (p) { return { index: p.index, seatLabel: p.seatLabel }; })
      }]
    };

    api('/trips', { method: 'POST', body: body }).then(function (trip) {
      S.trip = trip;
      return api('/trips/' + encodeURIComponent(trip.tripId) + '/payments');
    }).then(function (pm) {
      renderPayment(pm);
    }).catch(function (e) {
      shell(3, errorBox(e.message));
    });
  }

  function renderPayment(pm) {
    var methods = (pm && pm.items) || [];
    var trip = (pm && pm.trip) || S.trip || {};
    var due = trip.outstandingAmount != null ? trip.outstandingAmount : trip.price;

    var summary =
      '<div class="bg-textDark text-white rounded-card p-6 mb-5">' +
        '<div class="flex items-center justify-between gap-4 flex-wrap">' +
          '<div><p class="text-xs uppercase tracking-wider font-bold text-slate-300">Jumla ya Malipo</p>' +
            '<p class="font-display text-3xl font-extrabold">' + money(due, trip.currencyCode) + '</p></div>' +
          countdownHtml(trip) +
        '</div></div>';

    var list;
    if (!methods.length) {
      list = errorBox('Hakuna njia za malipo zilizopatikana kwa sasa.');
    } else {
      list = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + methods.map(function (m, i) {
        var name = (m.provider && m.provider.name) || m.name || 'Njia ya Malipo';
        var logo = (m.provider && m.provider.logoUrl) || m.logoUrl || '';
        return '<button type="button" data-bf="pay" data-idx="' + i + '" class="flex items-center gap-3 bg-white border border-slate-200 rounded-card shadow-card p-4 text-left hover:border-govBlue hover:shadow-lift active:scale-[0.99] transition-all">' +
          (logo ? '<img src="' + esc(logo) + '" alt="" class="h-9 w-9 object-contain rounded-btn">' : '<span class="flex h-9 w-9 items-center justify-center rounded-btn bg-govBlue/5 text-govBlue"><i data-lucide="smartphone" class="w-5 h-5"></i></span>') +
          '<span><span class="block font-bold text-textDark">' + esc(name) + '</span>' +
          (m.description ? '<span class="block text-xs text-slate-500">' + esc(m.description) + '</span>' : '') + '</span>' +
          '<i data-lucide="chevron-right" class="w-5 h-5 text-slate-400 ml-auto"></i></button>';
      }).join('') + '</div>';
    }

    shell(3,
      '<h2 class="font-display text-2xl font-bold text-textDark mb-1">Malipo</h2>' +
      '<p class="text-slate-600 font-medium mb-5">Chagua njia ya malipo. Utapokea ombi la kulipa kwenye simu yako.</p>' +
      summary + list);

    startCountdown(trip);
    root.querySelectorAll('[data-bf="pay"]').forEach(function (btn) {
      btn.addEventListener('click', function () { initiatePayment(methods[parseInt(btn.getAttribute('data-idx'), 10)]); });
    });
    icons();
  }

  function initiatePayment(method) {
    var token = method && method.action && method.action.initiate && method.action.initiate.token;
    var redirect = method && method.action && method.action.redirect && method.action.redirect.url;
    if (redirect) { window.open(redirect, '_blank', 'noopener'); return; }
    if (!token) { alert('Njia hii ya malipo haiwezi kuanzishwa moja kwa moja.'); return; }

    root.setAttribute('data-stage', 'payment');
    shell(3, spinner('Inatuma ombi la malipo kwenye simu…'));

    api('/trips/' + encodeURIComponent(S.trip.tripId) + '/payments', {
      method: 'POST',
      body: { token: token, phoneOverride: S.contact.phone || null }
    }).then(function () {
      renderAwaitingPayment();
      pollPaymentStatus();
    }).catch(function (e) { shell(3, errorBox(e.message)); });
  }

  function renderAwaitingPayment() {
    shell(3,
      '<div class="bg-white border border-slate-200 rounded-card shadow-card p-10 text-center">' +
        '<i data-lucide="loader-circle" class="bf-spin w-12 h-12 text-govBlue mx-auto"></i>' +
        '<h3 class="font-display text-2xl font-bold text-textDark mt-5 mb-2">Inasubiri malipo</h3>' +
        '<p class="text-slate-600 font-medium max-w-md mx-auto">Angalia simu yako (' + esc(S.contact.phone) + ') na weka PIN yako kukamilisha malipo. Ukurasa huu utajisasisha wenyewe.</p>' +
        '<div data-bf="poll-note" class="mt-4 text-sm font-semibold text-slate-500">Inaangalia hali ya malipo…</div>' +
      '</div>');
    icons();
  }

  function pollPaymentStatus() {
    clearInterval(S.pollTimer);
    S.pollTimer = setInterval(function () {
      api('/trips/' + encodeURIComponent(S.trip.tripId) + '/payments/status').then(function (st) {
        if (st.paymentCompleted || st.confirmed) { clearTimers(); renderTicket(st); }
        else if (st.expired || st.cancelled) { clearTimers(); shell(3, errorBox('Muda wa malipo umeisha au umeghairiwa. Tafadhali anza upya.')); }
      }).catch(function () { /* keep polling on transient errors */ });
    }, 4000);
  }

  function renderTicket(status) {
    var ticketUrl = CONFIG.API_BASE + '/trips/' + encodeURIComponent(S.trip.tripId) + '/ticket?format=pdf';
    shell(3,
      '<div class="bg-white border border-slate-200 rounded-card shadow-card p-10 text-center">' +
        '<span class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-govBlue text-white mb-4"><i data-lucide="check" class="w-8 h-8"></i></span>' +
        '<h3 class="font-display text-2xl font-bold text-textDark mb-2">Malipo Yamekamilika!</h3>' +
        '<p class="text-slate-600 font-medium mb-6">Asante. Tiketi yako iko tayari' + (S.trip.tripReference ? ' (Kumb: <strong>' + esc(S.trip.tripReference) + '</strong>)' : '') + '.</p>' +
        '<div class="flex items-center justify-center gap-3 flex-wrap">' +
          '<a href="' + esc(ticketUrl) + '" target="_blank" rel="noopener" class="inline-flex items-center gap-2 bg-govGold text-textDark font-bold py-3 px-6 rounded-btn hover:bg-govGoldDark active:scale-95 transition-all"><i data-lucide="download" class="w-5 h-5"></i> Pakua Tiketi</a>' +
          '<button type="button" data-bf="done" class="inline-flex items-center gap-2 bg-govBlue text-white font-bold py-3 px-6 rounded-btn hover:bg-govBlueDark active:scale-95 transition-all">Mwisho</button>' +
        '</div></div>');
    root.querySelector('[data-bf="done"]').addEventListener('click', close);
    icons();
  }

  // ---------------------------------------------------------------- countdown
  function countdownHtml(trip) {
    if (!trip.expireDateTime) return '';
    return '<div class="text-right"><p class="text-xs uppercase tracking-wider font-bold text-slate-300">Muda uliobaki</p>' +
      '<p data-bf="countdown" class="font-display text-2xl font-extrabold text-govGold">--:--</p></div>';
  }

  function startCountdown(trip) {
    if (!trip.expireDateTime) return;
    var end = new Date(trip.expireDateTime).getTime();
    var elGetter = function () { return root.querySelector('[data-bf="countdown"]'); };
    clearInterval(S.countdownTimer);
    function tick() {
      var el = elGetter(); if (!el) { clearInterval(S.countdownTimer); return; }
      var ms = end - Date.now();
      if (ms <= 0) { el.textContent = '00:00'; clearInterval(S.countdownTimer); return; }
      var m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
      el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    tick();
    S.countdownTimer = setInterval(tick, 1000);
  }

  // ---------------------------------------------------------------- boot
  function init() {
    root = $('bf-root');
    sectionEl = $('booking-flow');
    mainEl = $('main-content');
    footerEl = $('main-footer');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.BookingFlow = { start: function (q) { if (!root) init(); start(q); }, close: close, isActive: function () { return S.active; } };
})();

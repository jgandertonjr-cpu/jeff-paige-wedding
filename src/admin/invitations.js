/* The dashboard passes the authenticated response here. Keep codes out of
   downloads, browser storage, URLs and requests that change the list. */
window.setupInvitations = function (helpers) {
  'use strict';
  const { $, el, load, signOut } = helpers;
  const panel = $('invitations');
  const search = $('inv-search');
  const list = $('inv-list');
  const message = $('inv-message');
  const dialog = $('invite-dialog');
  const form = $('invite-form');
  const fields = $('inv-fields');
  const save = $('inv-save');
  const cancel = $('inv-cancel');
  const file = $('inv-file');
  let version, guests = [], locked = new Set(), pending, saving = false;
  let lastId = Date.now();

  function freshId() {
    let id;
    do { id = String(++lastId); } while (guests.some(g => g.id === id));
    return id;
  }

  function button(label, name, action) {
    const node = el('button', { type: 'button', className: 'linkish', text: label, 'aria-label': label + ' ' + name });
    node.addEventListener('click', action);
    return node;
  }

  function names(g) {
    return [g.name, ...g.party.map(p => p.name || 'Guest of their choice')].join(', ');
  }

  function matches() {
    const q = search.value.toLowerCase().trim();
    return guests.filter(g => names(g).toLowerCase().includes(q));
  }

  async function copy(g) {
    try {
      await navigator.clipboard.writeText(g.code);
      if (panel.hidden) return;
      message.textContent = 'Copied the code for ' + g.name + '.';
    } catch {
      message.textContent = 'Select the code beside the name to copy it manually.';
    }
  }

  function render() {
    const rows = matches();
    const count = guests.length;
    $('inv-count').textContent = count + (count === 1 ? ' invitation' : ' invitations');
    $('inv-import').hidden = !!count;
    $('inv-add').disabled = count >= 500;
    $('inv-print').hidden = search.hidden = !count;
    $('inv-print').disabled = !rows.length;
    $('inv-print').textContent = search.value.trim() ? 'Print matching codes' : 'Print codes';
    message.textContent = !rows.length && count ? 'No invitations match this search.' : '';
    list.replaceChildren(...rows.map(g => {
      const replied = locked.has(g.id);
      return el('li', { className: 'actions' }, [
        el('div', { className: 'invite-names' }, [
          el('span', { text: g.name, className: 'name' }),
          el('div', { text: g.party.map(p => p.name || 'Guest of their choice').join(', '), className: 'small' })
        ]),
        el('code', { text: g.code }),
        button('Copy code', 'for ' + g.name, () => copy(g)),
        replied ? el('span', { className: 'small', text: 'Replied · locked' }) : button('Edit', g.name, () => edit(g)),
        !replied && button('Remove', g.name, () => remove(g))
      ]);
    }));
  }

  $('inv-print').addEventListener('click', () => {
    const print = $('print-codes');
    print.replaceChildren(...matches().map(g => el('section', {}, [
      el('strong', { text: names(g) }),
      el('div', { text: 'RSVP code' }),
      el('code', { text: g.code })
    ])));
    document.body.classList.add('printing-codes');
    window.print();
  });
  window.addEventListener('afterprint', () => {
    document.body.classList.remove('printing-codes');
    $('print-codes').replaceChildren();
  });

  function open(title, description, label, buildList) {
    $('inv-title').textContent = title;
    $('inv-description').textContent = description;
    $('inv-error').textContent = '';
    save.textContent = label;
    pending = buildList;
    dialog.showModal();
  }

  function edit(g) {
    const name = el('input', { id: 'inv-primary', required: true, maxlength: 120, value: g ? g.name : '' });
    const party = el('div');
    const add = button('Add companion', 'to this invitation', () => addPerson('').focus());
    function addPerson(value) {
      const input = el('input', { maxlength: 120, value, placeholder: 'Guest of their choice' });
      const drop = button('Remove', 'companion', () => {
        row.remove();
        labelParty();
        add.disabled = false;
        add.focus();
      });
      const row = el('div', { className: 'companion' }, [input, drop]);
      party.appendChild(row);
      labelParty();
      add.disabled = party.childElementCount >= 11;
      return input;
    }
    if (g) g.party.forEach(p => addPerson(p.name));
    fields.replaceChildren(
      el('label', { for: 'inv-primary', text: 'Invited guest' }), name,
      el('p', { className: 'small', text: 'Add a row for each companion. Leave the name blank if the guest can choose whom to bring.' }),
      party, add
    );
    function labelParty() {
      Array.from(party.children).forEach((row, index) => {
        row.firstChild.setAttribute('aria-label', 'Companion ' + (index + 1));
        row.lastChild.setAttribute('aria-label', 'Remove companion ' + (index + 1));
      });
    }
    open(g ? 'Edit invitation' : 'Add invitation',
      g ? 'Changing a name or the party issues a new code. Share it with the guest after saving.' : 'Save to create a private code for this party.',
      'Save invitation', () => {
        if (!name.value.trim()) throw Error('Enter the invited guest’s name.');
        const entry = {
          id: g ? g.id : freshId(), name: name.value.trim(),
          party: Array.from(party.querySelectorAll('input'), input => ({ name: input.value.trim() }))
        };
        return g ? guests.map(item => item === g ? entry : item) : guests.concat(entry);
      });
    name.focus();
  }

  function remove(g) {
    fields.replaceChildren(el('p', { className: 'name', text: names(g) }));
    open('Remove invitation?', 'This will cancel the code for everyone on this invitation.', 'Remove invitation',
      () => guests.filter(item => item !== g));
    cancel.focus();
  }

  function reviewImport(data) {
    if (!Array.isArray(data.guests) || !data.guests.length || data.guests.length > 500) throw Error();
    const ids = new Set();
    function clean(value) {
      if (typeof value !== 'string' || value.trim().length > 120) throw Error();
      return value.trim();
    }
    const entries = data.guests.map(g => {
      if (typeof g.id !== 'string' && !Number.isSafeInteger(g.id)) throw Error();
      const id = String(g.id);
      const name = clean(g.name);
      const party = g.party ?? [];
      if (!/^\d{1,16}$/.test(id) || ids.has(id) || !name || !Array.isArray(party) || party.length > 11) throw Error();
      ids.add(id);
      return { id, name, party: party.map(p => ({ name: clean(p.name) })) };
    });
    fields.replaceChildren(el('ol', { id: 'inv-review' }, entries.map(g => el('li', { text: names(g) }))));
    open('Review invitations', 'Check the names below. Saving creates a new private code for each invitation.',
      'Import ' + entries.length + (entries.length === 1 ? ' invitation' : ' invitations'), () => entries);
  }

  file.addEventListener('change', async () => {
    const selected = file.files[0];
    file.value = '';
    if (!selected || guests.length) return;
    const start = version;
    try {
      if (selected.size > 5000000) throw Error();
      const data = JSON.parse(await selected.text());
      if (start === version && !guests.length && !dialog.open) reviewImport(data);
    } catch {
      message.textContent = 'Check guests.json. Use up to 500 invitations with unique numeric IDs, up to 12 people per invitation and names up to 120 characters.';
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!pending || saving) return;
    let next;
    try {
      next = pending().map(({ id, name, party }) => ({ id, name, party: party.map(p => ({ name: p.name })) }));
    } catch (err) {
      $('inv-error').textContent = err.message;
      return;
    }
    saving = save.disabled = cancel.disabled = true;
    fields.inert = true;
    $('inv-error').textContent = 'Saving…';
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', version, guests: next })
      });
      if (res.status === 401) return signOut();
      const result = await res.json();
      if (!res.ok || !result.ok) {
        $('inv-error').textContent = result.error || 'Couldn’t save. Cancel and refresh the list to try again.';
        return;
      }
      const changed = next.findIndex((g, index) => !guests[index] || g.name !== guests[index].name ||
        JSON.stringify(g.party) !== JSON.stringify(guests[index].party));
      dialog.close();
      search.value = '';
      await load();
      if (!panel.hidden) {
        message.textContent = 'Guest list saved.';
        const target = list.children[changed]?.querySelector('button') || $('inv-add');
        target.focus();
      }
    } catch {
      $('inv-error').textContent = 'Couldn’t confirm the save. Cancel and refresh to check the list before trying again.';
    } finally {
      fields.inert = false;
      saving = save.disabled = cancel.disabled = false;
    }
  });

  search.addEventListener('input', render);
  $('inv-add').addEventListener('click', () => edit());
  cancel.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    fields.replaceChildren();
    pending = null;
  });

  return function update(data, invitations) {
    if (dialog.open) dialog.close();
    version = data && data.version;
    panel.hidden = typeof version !== 'string' || !Array.isArray(data.guests) || !!data.guestsMissing;
    guests = panel.hidden ? [] : data.guests;
    locked = new Set(invitations.filter(i => i.onList && i.status !== 'awaiting').map(i => i.id.slice(2)));
    if (panel.hidden) search.value = '';
    render();
  };
};

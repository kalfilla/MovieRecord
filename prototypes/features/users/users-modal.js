(function () {
  'use strict';
  const NS = (window.__MR_USERS__ = window.__MR_USERS__ || {});

  function openUserDialog(existingUser) {
    const shell = window.MovieRecordShell;
    const l = NS.TXT[shell.prefs.get().language] || NS.TXT.es;
    const masterGroups = NS.readAccessGroups();
    const allCollections = NS.readCollections();

    let dlg = document.getElementById('usr-dialog');
    if (dlg) dlg.remove();

    dlg = document.createElement('dialog');
    dlg.id = 'usr-dialog';
    dlg.className = 'usr-dialog';
    dlg.setAttribute('aria-labelledby', 'usr-dialog-title');

    const head = document.createElement('div');
    head.className = 'usr-dialog__head';
    const title = document.createElement('h2');
    title.id = 'usr-dialog-title';
    title.className = 'usr-dialog__title';
    title.textContent = existingUser ? l.modalEdit : l.modalNew;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'usr-btn';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', l.cancel);
    closeBtn.addEventListener('click', () => dlg.close());
    head.append(title, closeBtn);

    const form = document.createElement('form');
    const body = document.createElement('div');
    body.className = 'usr-dialog__body';

    // Section 1: Identity & Role
    const secId = document.createElement('div');
    secId.className = 'usr-section';
    const secIdTitle = document.createElement('h3');
    secIdTitle.className = 'usr-section__title';
    secIdTitle.textContent = l.secIdentity;
    const idGrid = document.createElement('div');
    idGrid.className = 'usr-field-grid';

    const nameField = document.createElement('div');
    nameField.className = 'usr-field';
    const nameLbl = document.createElement('label');
    nameLbl.htmlFor = 'usr-f-name';
    nameLbl.textContent = l.fldName;
    const nameInput = document.createElement('input');
    nameInput.id = 'usr-f-name';
    nameInput.type = 'text';
    nameInput.required = true;
    nameInput.className = 'usr-input';
    nameInput.value = existingUser ? existingUser.name : '';
    nameField.append(nameLbl, nameInput);

    const emailField = document.createElement('div');
    emailField.className = 'usr-field';
    const emailLbl = document.createElement('label');
    emailLbl.htmlFor = 'usr-f-email';
    emailLbl.textContent = l.fldEmail;
    const emailInput = document.createElement('input');
    emailInput.id = 'usr-f-email';
    emailInput.type = 'email';
    emailInput.required = true;
    emailInput.className = 'usr-input usr-input--mono';
    emailInput.value = existingUser ? existingUser.email : '';
    emailField.append(emailLbl, emailInput);

    const roleField = document.createElement('div');
    roleField.className = 'usr-field';
    const roleLbl = document.createElement('label');
    roleLbl.htmlFor = 'usr-f-role';
    roleLbl.textContent = l.fldRole;
    const roleSel = document.createElement('select');
    roleSel.id = 'usr-f-role';
    roleSel.className = 'usr-select';
    ['admin-ops', 'curator', 'viewer'].forEach((r) => {
      const o = document.createElement('option');
      o.value = r;
      o.textContent = r;
      if (existingUser && existingUser.role === r) o.selected = true;
      roleSel.appendChild(o);
    });
    roleField.append(roleLbl, roleSel);

    const statusField = document.createElement('div');
    statusField.className = 'usr-field';
    const statusLbl = document.createElement('label');
    statusLbl.htmlFor = 'usr-f-status';
    statusLbl.textContent = l.fldStatus;
    const statusSel = document.createElement('select');
    statusSel.id = 'usr-f-status';
    statusSel.className = 'usr-select';
    [
      ['active', l.statusActive],
      ['inactive', l.statusInactive],
    ].forEach(([val, lbl]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = lbl;
      const isActive = existingUser ? existingUser.active : true;
      if ((val === 'active') === isActive) o.selected = true;
      statusSel.appendChild(o);
    });
    statusField.append(statusLbl, statusSel);

    idGrid.append(nameField, emailField, roleField, statusField);
    secId.append(secIdTitle, idGrid);

    // Section 2: Password (Keycloak, no SMTP)
    const secPw = document.createElement('div');
    secPw.className = 'usr-section';
    const secPwTitle = document.createElement('h3');
    secPwTitle.className = 'usr-section__title';
    secPwTitle.textContent = l.secPassword;

    const pwLbl = document.createElement('label');
    pwLbl.htmlFor = 'usr-f-pw';
    pwLbl.className = 'usr-email';
    pwLbl.textContent = l.fldPassword;

    const pwRow = document.createElement('div');
    pwRow.className = 'usr-pw-row';
    const pwInput = document.createElement('input');
    pwInput.id = 'usr-f-pw';
    pwInput.type = 'password';
    pwInput.className = 'usr-input usr-input--mono';
    pwInput.placeholder = l.fldPasswordPh;
    pwInput.autocomplete = 'new-password';

    const togglePwBtn = document.createElement('button');
    togglePwBtn.type = 'button';
    togglePwBtn.className = 'usr-btn';
    togglePwBtn.textContent = l.showPw;
    togglePwBtn.addEventListener('click', () => {
      const hidden = pwInput.type === 'password';
      pwInput.type = hidden ? 'text' : 'password';
      togglePwBtn.textContent = hidden ? l.hidePw : l.showPw;
    });

    const genBtn = document.createElement('button');
    genBtn.type = 'button';
    genBtn.className = 'usr-btn';
    genBtn.textContent = l.genPassword;
    genBtn.addEventListener('click', () => {
      pwInput.value = NS.generatePassword(16);
      pwInput.type = 'text';
      togglePwBtn.textContent = l.hidePw;
      shell.toast(l.toastPwGen);
    });
    pwRow.append(pwInput, togglePwBtn, genBtn);

    const forceLbl = document.createElement('label');
    forceLbl.className = 'usr-check';
    const forceChk = document.createElement('input');
    forceChk.type = 'checkbox';
    forceChk.checked = existingUser ? !!existingUser.forcePasswordChange : true;
    forceLbl.append(forceChk, document.createTextNode(l.forceChange));

    secPw.append(secPwTitle, pwLbl, pwRow, forceLbl);

    // Section 3: Access Groups (MovieRecordTagPicker)
    const secGrp = document.createElement('div');
    secGrp.className = 'usr-section';
    const secGrpTitle = document.createElement('h3');
    secGrpTitle.className = 'usr-section__title';
    secGrpTitle.textContent = l.secGroups;
    const grpPickerHost = document.createElement('div');
    let selectedGroups = existingUser ? existingUser.groups.slice() : ['Familia'];
    if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
      window.MovieRecordTagPicker.render(grpPickerHost, {
        options: masterGroups,
        selected: selectedGroups,
        placeholder: l.groupsPlaceholder,
        onChange: (next) => {
          selectedGroups = next;
        },
      });
    } else {
      grpPickerHost.textContent = selectedGroups.join(', ');
    }
    secGrp.append(secGrpTitle, grpPickerHost);

    // Section 4: Bidirectional Collections RO/RW
    const secCol = document.createElement('div');
    secCol.className = 'usr-section';
    const secColTitle = document.createElement('h3');
    secColTitle.className = 'usr-section__title';
    secColTitle.textContent = l.secCollections;
    const colMap = new Map();
    if (existingUser && Array.isArray(existingUser.collections)) {
      existingUser.collections.forEach((c) => colMap.set(c.id, c.access));
    }
    const colList = document.createElement('div');
    colList.className = 'usr-col-list';
    allCollections.forEach((col) => {
      const row = document.createElement('div');
      row.className = 'usr-col-row';
      const nm = document.createElement('span');
      nm.textContent = col.name;
      const sel = document.createElement('select');
      sel.className = 'usr-select';
      sel.setAttribute('aria-label', col.name);
      [
        ['NONE', l.noAccess],
        ['RO', 'RO'],
        ['RW', 'RW'],
      ].forEach(([val, lbl]) => {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = lbl;
        const cur = colMap.get(col.id) || 'NONE';
        if (cur === val) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        if (sel.value === 'NONE') colMap.delete(col.id);
        else colMap.set(col.id, sel.value);
      });
      row.append(nm, sel);
      colList.appendChild(row);
    });
    secCol.append(secColTitle, colList);

    body.append(secId, secPw, secGrp, secCol);

    const foot = document.createElement('div');
    foot.className = 'usr-dialog__foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'usr-btn';
    cancelBtn.textContent = l.cancel;
    cancelBtn.addEventListener('click', () => dlg.close());
    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'usr-btn usr-btn--primary';
    saveBtn.textContent = l.save;
    foot.append(cancelBtn, saveBtn);

    form.append(body, foot);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      if (!nameVal || !emailVal) return;
      const nextCols = Array.from(colMap.entries()).map(([id, access]) => ({ id, access }));
      const nextActive = statusSel.value === 'active';

      let targetId;
      if (existingUser) {
        existingUser.name = nameVal;
        existingUser.email = emailVal;
        existingUser.role = roleSel.value;
        existingUser.active = nextActive;
        existingUser.groups = selectedGroups.slice();
        existingUser.collections = nextCols;
        existingUser.forcePasswordChange = forceChk.checked;
        targetId = existingUser.id;
      } else {
        targetId = 'usr-' + String(Date.now()).slice(-4);
        NS.state.users.unshift({
          id: targetId,
          name: nameVal,
          email: emailVal,
          role: roleSel.value,
          active: nextActive,
          groups: selectedGroups.slice(),
          collections: nextCols,
          forcePasswordChange: forceChk.checked,
        });
      }
      NS.saveUsers(NS.state.users);
      NS.syncCollectionsFromUser(targetId, nextCols);
      dlg.close();
      shell.toast(l.toastSaved);
      if (NS.mainRef) NS.render(NS.mainRef);
    });

    dlg.append(head, form);
    dlg.addEventListener('click', (ev) => {
      if (ev.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => {
      if (NS.lastTriggerEl && typeof NS.lastTriggerEl.focus === 'function') {
        NS.lastTriggerEl.focus();
      }
    });

    document.body.appendChild(dlg);
    dlg.showModal();
    nameInput.focus();
  }

  NS.openUserDialog = openUserDialog;
})();

(() => {
  'use strict';
  const { products, money, icon, branches, getBranch, setBranch, openMenu, toast } = window.Jamra;
  const byId = new Map(products.map(item => [item.id, item]));
  const cartKey = 'jamra.cart.eg.v1';
  const historyKey = 'jamra.orders.eg.v1';
  const deliveryFee = 45;
  const freeDeliveryAt = 600;
  const maxQty = 99;

  const paymentMethods = [
    { id: 'cash', name: 'الدفع عند الاستلام', desc: 'كاش أو ماكينة فيزا مع المندوب', icon: 'cash' },
    { id: 'wallet', name: 'محفظة إلكترونية', desc: 'فودافون كاش · أورنج · اتصالات · WE Pay', icon: 'wallet' },
    { id: 'instapay', name: 'إنستا باي (InstaPay)', desc: 'تحويل لحظي مباشر بالجنيه المصري', icon: 'instapay' },
    { id: 'card', name: 'بطاقة بنكية', desc: 'فيزا · ماستركارد · ميزة (عرض تجريبي)', icon: 'card' }
  ];

  const promoCodes = {
    JAMRA10: { type: 'percent', value: 10, label: 'خصم 10% (JAMRA10)' },
    FREE50: { type: 'shipping', value: deliveryFee, label: 'توصيل مجاني (FREE50)' }
  };

  const drawer = document.createElement('dialog');
  drawer.className = 'ord-drawer';
  drawer.setAttribute('aria-labelledby', 'ord-title');
  drawer.dir = 'rtl';
  document.body.append(drawer);

  const find = selector => drawer.querySelector(selector);
  const escape = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const price = egp => `<bdi class="ord-money">${money(egp)}</bdi>`;

  let cart = readCart();
  let ordersHistory = readHistory();
  let activePromo = null;
  let undo = null;

  function readCart() {
    try {
      const rows = JSON.parse(localStorage.getItem(cartKey) || '[]');
      return rows.filter(row =>
        byId.has(row?.id) &&
        Number.isInteger(row.qty) &&
        row.qty > 0 &&
        row.qty <= maxQty &&
        typeof row.note === 'string' &&
        (row.unitPrice === undefined || (Number.isFinite(row.unitPrice) && row.unitPrice >= 0))
      );
    } catch {
      return [];
    }
  }

  function readHistory() {
    try {
      const rows = JSON.parse(localStorage.getItem(historyKey) || '[]');
      return Array.isArray(rows) ? rows.slice(0, 20) : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(historyKey, JSON.stringify(ordersHistory.slice(0, 20)));
    } catch {}
  }

  function sync(save = true) {
    if (save) {
      try {
        if (cart.length) localStorage.setItem(cartKey, JSON.stringify(cart));
        else localStorage.removeItem(cartKey);
      } catch {}
    }
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-count]').forEach(badge => {
      badge.textContent = count;
      if (save && badge.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 220 });
      }
    });
  }

  function rowPrice(row) {
    return typeof row.unitPrice === 'number' ? row.unitPrice : byId.get(row.id).price;
  }

  function addCustom(id, quantity = 1, note = '', unitPrice) {
    if (!Number.isInteger(quantity) || quantity < 1 || !byId.has(id)) return false;
    const base = byId.get(id).price;
    const finalPrice = typeof unitPrice === 'number' ? Math.round(unitPrice) : base;
    const cleanNote = String(note || '').trim().slice(0, 300);
    const existing = cart.find(item => item.id === id && item.note === cleanNote && rowPrice(item) === finalPrice);
    if ((existing?.qty || 0) + quantity > maxQty) {
      toast(`الحد الأعلى لكل صنف ${maxQty} قطعة`);
      return false;
    }
    if (existing) existing.qty += quantity;
    else cart.push({ id, qty: quantity, note: cleanNote, unitPrice: finalPrice });
    sync();
    toast(`أضفنا ${byId.get(id).name} للسلّة`);
    return true;
  }

  function addMany(ids, quantity = 1, note = '') {
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    const cleanNote = String(note || '').trim().slice(0, 300);
    const next = cart.map(row => ({ ...row }));
    for (const id of ids) {
      if (!byId.has(id)) return false;
      const base = byId.get(id).price;
      const existing = next.find(item => item.id === id && item.note === cleanNote && rowPrice(item) === base);
      if ((existing?.qty || 0) + quantity > maxQty) {
        toast(`الحد الأعلى لكل صنف ${maxQty} قطعة`);
        return false;
      }
      if (existing) existing.qty += quantity;
      else next.push({ id, qty: quantity, note: cleanNote, unitPrice: base });
    }
    cart = next;
    sync();
    return true;
  }

  function add(id, quantity = 1, note = '') {
    if (addMany([id], quantity, note)) toast(`أضفنا ${byId.get(id).name} للسلّة`);
  }

  function subtotal() {
    return cart.reduce((sum, row) => sum + rowPrice(row) * row.qty, 0);
  }

  function computeDiscount(sub) {
    if (!activePromo) return 0;
    if (activePromo.type === 'percent') return Math.round((sub * activePromo.value) / 100);
    return 0;
  }

  function computeShipping(isDelivery, sub) {
    if (!isDelivery) return 0;
    if (sub >= freeDeliveryAt) return 0;
    if (activePromo?.type === 'shipping') return 0;
    return deliveryFee;
  }

  function totalsHTML(isDelivery) {
    const sub = subtotal();
    const disc = computeDiscount(sub);
    const ship = isDelivery === undefined ? 0 : computeShipping(isDelivery, sub);
    const grand = Math.max(0, sub - disc) + ship;
    return `<div class="ord-totals" aria-live="polite">
      <div><span>المجموع الفرعي</span>${price(sub)}</div>
      ${disc > 0 ? `<div class="ord-discount"><span>${escape(activePromo.label)}</span><bdi class="ord-money">- ${money(disc)}</bdi></div>` : ''}
      ${isDelivery !== undefined ? `<div><span>التوصيل</span>${ship === 0 ? `<strong style="color:#196b38">${isDelivery ? 'مجانًا' : 'استلام من الفرع'}</strong>` : price(ship)}</div>` : ''}
      <div class="ord-sum"><span>${isDelivery === undefined ? 'مجموع السلّة' : 'الإجمالي النهائي'}</span>${price(grand)}</div>
    </div>`;
  }

  function stepsHTML(activeIdx) {
    const names = ['١. السلّة', '٢. التوصيل والدفع', '٣. التأكيد'];
    return `<div class="ord-steps">${names.map((n, i) => `<span class="${i === activeIdx ? 'active' : i < activeIdx ? 'done' : ''}">${n}</span>`).join('')}</div>`;
  }

  function layout(title, body, footer = '', back = '', stepIdx = null) {
    drawer.innerHTML = `
      <header class="ord-head">
        ${back ? `<button type="button" class="ord-circle" data-ord="${back}" aria-label="رجوع">${icon('back')}</button>` : icon('bag')}
        <h2 id="ord-title" tabindex="-1">${title}</h2>
        <button type="button" class="ord-circle" data-ord="history" aria-label="طلباتي السابقة">${icon('receipt')}</button>
        <button type="button" class="ord-circle" data-ord="close" aria-label="إغلاق">${icon('close')}</button>
      </header>
      ${stepIdx !== null ? stepsHTML(stepIdx) : ''}
      <div class="ord-body">${body}</div>
      ${footer ? `<footer class="ord-foot">${footer}</footer>` : ''}`;
    if (!drawer.open) drawer.showModal();
    find('#ord-title').focus({ preventScroll: true });
  }

  function showCart() {
    if (!cart.length) {
      activePromo = null;
      layout('سلّتي', `<div class="ord-status">
        <span class="ord-seal">${icon('bag')}</span>
        <h3>سلّتك فاضية</h3>
        <p>تصفّح أكثر من 60 صنف من الشاورما، البرغر، المشاوي والحلويات.</p>
        <button class="ord-cta" data-ord="menu">تصفّح المتجر ${icon('arrow')}</button>
        ${undo ? '<button class="ord-link" data-ord="undo">تراجع عن الحذف</button>' : ''}
      </div>`, '', '', 0);
      return;
    }

    const sub = subtotal();
    const remain = Math.max(0, freeDeliveryAt - sub);
    const pct = Math.min(100, Math.round((sub / freeDeliveryAt) * 100));

    const freeBar = `<div class="ord-free-bar">
      ${remain > 0
        ? `أضف <strong>${money(remain)}</strong> كمان للحصول على <strong>توصيل مجاني</strong> داخل القاهرة والجيزة.`
        : `مبروك! طلبك مؤهل لـ <strong>التوصيل المجاني</strong>.`}
      <div class="ord-free-track"><span style="width:${pct}%"></span></div>
    </div>`;

    const rows = cart.map((row, index) => {
      const p = byId.get(row.id);
      const title = escape(p.name);
      const unit = rowPrice(row);
      return `<article class="ord-line" data-idx="${index}">
        <img src="${escape(p.image)}" alt="">
        <div class="ord-details">
          <h3>${title}</h3>
          ${row.note ? `<p>${escape(row.note)}</p>` : ''}
          <div class="ord-controls">
            <div class="ord-qty">
              <button data-ord="minus" aria-label="تقليل كمية ${title}" ${row.qty === 1 ? 'disabled' : ''}>${icon('minus')}</button>
              <output>${row.qty}</output>
              <button data-ord="plus" aria-label="زيادة كمية ${title}" ${row.qty >= maxQty ? 'disabled' : ''}>${icon('plus')}</button>
            </div>
            ${price(unit * row.qty)}
          </div>
        </div>
        <button class="ord-delete" data-ord="remove" aria-label="حذف ${title}">${icon('trash')}</button>
      </article>`;
    }).join('');

    const promoSection = `
      <div class="ord-promo">
        <input id="ord-promo-input" type="text" placeholder="كود خصم (مثلاً: JAMRA10)" value="${activePromo ? Object.keys(promoCodes).find(k => promoCodes[k] === activePromo) || '' : ''}">
        <button type="button" data-ord="apply-promo">تطبيق</button>
      </div>
      <p class="ord-promo-msg ${activePromo ? 'ok' : ''}" id="ord-promo-msg">${activePromo ? `تم تطبيق: ${activePromo.label}` : 'أكواد التجربة: JAMRA10 أو FREE50'}</p>`;

    layout(
      'سلّتي',
      `${freeBar}<div class="ord-lines">${rows}</div>${promoSection}
      <div class="ord-links">
        <button class="ord-link" data-ord="menu">${icon('plus')} أضف منتجات أخرى</button>
        <button class="ord-link" data-ord="clear">إفراغ السلّة</button>
      </div>`,
      `${totalsHTML()}<button class="ord-cta" data-ord="checkout">متابعة التوصيل والدفع ${icon('arrow')}</button>`,
      '',
      0
    );
  }

  function showCheckout() {
    if (!cart.length) { showCart(); return; }
    const chosen = getBranch();
    layout(
      'التوصيل والدفع',
      `<form id="ord-form" autocomplete="off">
        <p class="ord-hint">تجربة تسوّق تفاعلية بأسعار الجنيه المصري. استخدم بيانات تجريبية — لا يتم خصم أي مبالغ حقيقية.</p>

        <fieldset class="ord-modes">
          <legend>طريقة الاستلام</legend>
          <label><input type="radio" name="mode" value="pickup" checked>${icon('shop')} من الفرع</label>
          <label><input type="radio" name="mode" value="delivery">${icon('bike')} توصيل لحد الباب</label>
        </fieldset>

        <label class="ord-field" id="ord-pickup">فرع الاستلام
          <select id="ord-branch">${branches.map(name => `<option ${name === chosen ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select>
        </label>

        <div id="ord-delivery" hidden style="display:grid;gap:12px">
          <label class="ord-field">المحافظة / المنطقة
            <select id="ord-city" disabled>
              <option>القاهرة — المعادي</option>
              <option>القاهرة — مصر الجديدة</option>
              <option>القاهرة — مدينة نصر</option>
              <option>القاهرة — التجمع الخامس</option>
              <option>الجيزة — الدقي والمهندسين</option>
              <option>الجيزة — الشيخ زايد وأكتوبر</option>
            </select>
          </label>
          <label class="ord-field">العنوان بالتفصيل
            <input id="ord-address" type="text" placeholder="اسم الشارع، رقم العمارة، الدور والشقة" minlength="6" maxlength="160" disabled required>
          </label>
        </div>

        <label class="ord-field">الاسم بالكامل
          <input id="ord-name" type="text" placeholder="مثال: أحمد محمد" maxlength="60" required>
        </label>

        <label class="ord-field">رقم الموبايل المصري
          <input id="ord-phone" type="tel" dir="ltr" placeholder="010 1234 5678" maxlength="20" required>
        </label>

        <div>
          <span class="ord-section-title">طريقة الدفع (بالجنيه المصري)</span>
          <div class="ord-pay-grid">
            ${paymentMethods.map((m, i) => `
              <label class="ord-pay-option">
                <input type="radio" name="payment" value="${m.id}" ${i === 0 ? 'checked' : ''}>
                ${icon(m.icon)}
                <div><strong>${m.name}</strong><small>${m.desc}</small></div>
                <span class="ord-pay-check" aria-hidden="true"></span>
              </label>`).join('')}
          </div>
        </div>

        <div class="ord-pay-extra" id="pay-wallet" hidden>
          <p class="ord-hint">أدخل رقم المحفظة الإلكترونية (فودافون كاش / أورنج / اتصالات / WE Pay) للعرض التجريبي:</p>
          <label class="ord-field">رقم المحفظة
            <input id="ord-wallet-phone" type="tel" dir="ltr" placeholder="010 XXXX XXXX" maxlength="20" disabled>
          </label>
        </div>

        <div class="ord-pay-extra" id="pay-instapay" hidden>
          <p class="ord-hint">عنوان التحويل عبر إنستا باي (تجريبي):</p>
          <div class="ord-copy-row">
            <strong dir="ltr">jamra.eg@instapay</strong>
            <button type="button" data-ord="copy-insta">${icon('copy')} نسخ</button>
          </div>
          <label class="ord-field">حسابك أو رقم مرجع التحويل <small>(اختياري)</small>
            <input id="ord-insta-ref" type="text" placeholder="name@instapay" maxlength="60" disabled>
          </label>
        </div>

        <div class="ord-pay-extra" id="pay-card" hidden>
          <p class="ord-hint">بيانات البطاقة للعرض فقط (لا يتم تخزينها أو سحب أي مبلغ):</p>
          <label class="ord-field">رقم البطاقة
            <input id="ord-card-num" type="text" dir="ltr" inputmode="numeric" placeholder="5078 0300 1234 5678" maxlength="19" disabled>
          </label>
          <div class="ord-card-row">
            <label class="ord-field">تاريخ الانتهاء
              <input id="ord-card-exp" type="text" dir="ltr" inputmode="numeric" placeholder="MM/YY" maxlength="5" disabled>
            </label>
            <label class="ord-field">CVV
              <input id="ord-card-cvv" type="password" dir="ltr" inputmode="numeric" placeholder="123" maxlength="4" disabled>
            </label>
          </div>
        </div>
      </form>`,
      `<div id="ord-cost">${totalsHTML(false)}</div>
      <button class="ord-cta" type="submit" form="ord-form">مراجعة الطلب ${icon('arrow')}</button>`,
      'cart',
      1
    );

    const form = find('#ord-form');
    const isDelivery = () => form.elements.mode.value === 'delivery';
    const currentPay = () => form.elements.payment.value;

    const syncPayFields = () => {
      const p = currentPay();
      find('#pay-wallet').hidden = find('#ord-wallet-phone').disabled = p !== 'wallet';
      find('#pay-instapay').hidden = find('#ord-insta-ref').disabled = p !== 'instapay';
      const cardBox = find('#pay-card');
      const isCard = p === 'card';
      cardBox.hidden = !isCard;
      cardBox.querySelectorAll('input').forEach(inp => { inp.disabled = !isCard; });
    };

    form.addEventListener('change', event => {
      if (event.target.name === 'mode') {
        const del = isDelivery();
        find('#ord-pickup').hidden = find('#ord-branch').disabled = del;
        find('#ord-delivery').hidden = !del;
        find('#ord-city').disabled = find('#ord-address').disabled = !del;
        find('#ord-cost').innerHTML = totalsHTML(del);
      }
      if (event.target.name === 'payment') syncPayFields();
    });

    // Friendly formatting for demo card inputs
    const cardNum = find('#ord-card-num');
    cardNum.addEventListener('input', () => {
      const digits = cardNum.value.replace(/\D/g, '').slice(0, 16);
      cardNum.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    });
    const cardExp = find('#ord-card-exp');
    cardExp.addEventListener('input', () => {
      const digits = cardExp.value.replace(/\D/g, '').slice(0, 4);
      cardExp.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });

    form.addEventListener('input', event => event.target.setCustomValidity(''));

    const normalizeEgPhone = val =>
      val.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s()-]/g, '');

    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = find('#ord-name');
      const phone = find('#ord-phone');
      const address = find('#ord-address');
      const egPhoneRegex = /^(?:0|(?:\+|00)?20)1[0125]\d{8}$/;

      if (!name.value.trim()) name.setCustomValidity('اكتب اسمك بالكامل');
      if (isDelivery() && address.value.trim().length < 6) address.setCustomValidity('أدخل عنوان التوصيل بالتفصيل');
      if (!egPhoneRegex.test(normalizeEgPhone(phone.value))) {
        phone.setCustomValidity('أدخل رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015');
      }

      if (currentPay() === 'wallet') {
        const w = find('#ord-wallet-phone');
        if (!egPhoneRegex.test(normalizeEgPhone(w.value))) {
          w.setCustomValidity('أدخل رقم محفظة إلكترونية مصري صحيح');
        }
      }
      if (currentPay() === 'card') {
        const digits = cardNum.value.replace(/\D/g, '');
        if (digits.length < 12) cardNum.setCustomValidity('أدخل رقم بطاقة تجريبي (12-16 رقم)');
      }

      if (!form.reportValidity()) return;
      if (!isDelivery()) setBranch(find('#ord-branch').value);

      const payObj = paymentMethods.find(m => m.id === currentPay()) || paymentMethods[0];
      const payload = {
        delivery: isDelivery(),
        location: isDelivery()
          ? `${find('#ord-city').value} — ${address.value.trim()}`
          : `فرع ${find('#ord-branch').value}`,
        name: name.value.trim(),
        phone: phone.value.trim(),
        payment: payObj,
        paymentDetail:
          payObj.id === 'wallet' ? find('#ord-wallet-phone').value.trim() :
          payObj.id === 'instapay' ? (find('#ord-insta-ref').value.trim() || 'jamra.eg@instapay') :
          payObj.id === 'card' ? `بطاقة تنتهي بـ ${cardNum.value.replace(/\D/g, '').slice(-4)}` : ''
      };
      showReview(payload, form);
    });
  }

  function showReview(payload, savedForm) {
    savedForm.remove();
    const sub = subtotal();
    const disc = computeDiscount(sub);
    const ship = computeShipping(payload.delivery, sub);
    const grand = Math.max(0, sub - disc) + ship;

    layout(
      'مراجعة الطلب',
      `<div class="ord-review">
        <h3>${payload.delivery ? 'توصيل لحد الباب' : 'استلام من الفرع'}</h3>
        <p>${escape(payload.location)}</p>
        <p>${escape(payload.name)} · <bdi dir="ltr">${escape(payload.phone)}</bdi></p>
        <p>الدفع: <strong>${escape(payload.payment.name)}</strong>${payload.paymentDetail ? ` (${escape(payload.paymentDetail)})` : ''}</p>
      </div>
      ${cart.map(row => {
        const p = byId.get(row.id);
        return `<div class="ord-summary">
          <span>${row.qty} × ${escape(p.name)}${row.note ? `<small>${escape(row.note)}</small>` : ''}</span>
          ${price(rowPrice(row) * row.qty)}
        </div>`;
      }).join('')}
      <button class="ord-link" data-ord="cart">تعديل السلّة</button>`,
      `${totalsHTML(payload.delivery)}<button class="ord-cta" data-ord="confirm">تأكيد الطلب التجريبي ${icon('check')}</button>`,
      'edit',
      2
    );

    find('[data-ord="edit"]').onclick = () => {
      showCheckout();
      find('#ord-form').replaceWith(savedForm);
      find('#ord-cost').innerHTML = totalsHTML(payload.delivery);
    };

    find('[data-ord="confirm"]').onclick = () => confirmDemo(payload, grand);
  }

  function confirmDemo(payload, grand) {
    const orderNum = 'JM-' + Math.floor(1000 + Math.random() * 9000);
    const summaryText = cart.map(r => `${r.qty}× ${byId.get(r.id).name}`).join('، ');
    const record = {
      id: orderNum,
      date: new Date().toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }),
      total: grand,
      payment: payload.payment.name,
      mode: payload.delivery ? 'توصيل' : 'استلام من الفرع',
      location: payload.location,
      items: summaryText
    };
    ordersHistory.unshift(record);
    saveHistory();

    cart = [];
    activePromo = null;
    undo = null;
    sync();

    layout(
      'تم تأكيد الطلب',
      `<div class="ord-status">
        <span class="ord-seal">${icon('check')}</span>
        <h3>بالعافية!</h3>
        <p>اكتملت تجربة الطلب بنجاح ولم يتم خصم أي مبلغ حقيقي.</p>
        <div class="ord-receipt-box">
          <div class="ord-receipt-row"><span>رقم الطلب</span><strong dir="ltr">#${orderNum}</strong></div>
          <div class="ord-receipt-row"><span>الوقت المتوقع</span><strong>${payload.delivery ? '35 – 45 دقيقة' : '20 دقيقة'}</strong></div>
          <div class="ord-receipt-row"><span>طريقة الدفع</span><strong>${escape(payload.payment.name)}</strong></div>
          <div class="ord-receipt-row"><span>المكان</span><strong>${escape(payload.location)}</strong></div>
          <div class="ord-receipt-row"><span>الإجمالي</span><strong>${money(grand)}</strong></div>
        </div>
        <button class="ord-cta" data-ord="close">العودة للمتجر</button>
        <button class="ord-cta secondary" data-ord="history">عرض طلباتي السابقة</button>
      </div>`,
      '',
      '',
      2
    );
  }

  function showHistory() {
    if (!ordersHistory.length) {
      layout('طلباتي السابقة', `<div class="ord-status">
        <span class="ord-seal">${icon('receipt')}</span>
        <h3>مفيش طلبات لسه</h3>
        <p>لما تكمل طلب تجريبي، هيظهر هنا مع تفاصيل الدفع ورقم الإيصال.</p>
        <button class="ord-cta" data-ord="menu">ابدأ التسوّق ${icon('arrow')}</button>
      </div>`, '', 'cart');
      return;
    }

    const cards = ordersHistory.map(o => `
      <div class="ord-history-card">
        <div class="ord-history-top">
          <span dir="ltr">#${escape(o.id)}</span>
          <bdi class="ord-money">${money(o.total)}</bdi>
        </div>
        <div class="ord-history-meta">${escape(o.date)} · ${escape(o.mode)} · ${escape(o.payment)}</div>
        <div class="ord-history-items">${escape(o.items)}</div>
      </div>`).join('');

    layout(
      'طلباتي السابقة',
      `${cards}`,
      `<button class="ord-cta secondary" data-ord="clear-history">مسح سجل الطلبات</button>`,
      'cart'
    );
  }

  drawer.addEventListener('click', event => {
    if (event.target === drawer && event.clientX > drawer.getBoundingClientRect().right) drawer.close();
    const btn = event.target.closest('[data-ord]');
    const action = btn?.dataset.ord;
    if (!action) return;
    switch (action) {
      case 'close': drawer.close(); return;
      case 'menu': drawer.close(); openMenu(); return;
      case 'cart': showCart(); return;
      case 'checkout': showCheckout(); return;
      case 'history': showHistory(); return;
      case 'clear-history':
        ordersHistory = [];
        saveHistory();
        showHistory();
        toast('تم مسح سجل الطلبات');
        return;
      case 'copy-insta':
        navigator.clipboard?.writeText('jamra.eg@instapay').catch(() => {});
        toast('تم نسخ عنوان إنستا باي');
        return;
      case 'apply-promo': {
        const raw = (find('#ord-promo-input')?.value || '').trim().toUpperCase();
        if (!raw) {
          activePromo = null;
          showCart();
          return;
        }
        if (promoCodes[raw]) {
          activePromo = promoCodes[raw];
          toast(`تم تطبيق ${activePromo.label}`);
          showCart();
        } else {
          const msg = find('#ord-promo-msg');
          if (msg) {
            msg.className = 'ord-promo-msg';
            msg.textContent = 'كود غير صحيح — جرّب JAMRA10 أو FREE50';
          }
        }
        return;
      }
      case 'clear': undo = cart.slice(); cart = []; activePromo = null; break;
      case 'undo': cart = undo; undo = null; break;
      case 'remove': {
        undo = cart.slice();
        cart.splice(Number(event.target.closest('[data-idx]').dataset.idx), 1);
        break;
      }
      case 'plus':
      case 'minus': {
        const article = event.target.closest('[data-idx]');
        const row = cart[Number(article.dataset.idx)];
        row.qty += action === 'plus' ? 1 : -1;
        sync();
        showCart();
        return;
      }
      default: return;
    }
    sync();
    showCart();
  });

  drawer.addEventListener('close', () => {
    if (drawer.open) return;
    drawer.replaceChildren();
    undo = null;
  });

  sync(false);
  window.order = { add, addCustom, addMany, open: showCart, openHistory: showHistory };
})();

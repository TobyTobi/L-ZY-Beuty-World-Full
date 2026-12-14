// Shared demo script. It turns forms and the order list into a WhatsApp message.
// The business number comes from <body data-wa="234...">.
(function () {
  var wa = document.body.dataset.wa;
  function openWa(text) {
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  function naira(n) { return '₦' + n.toLocaleString('en-NG'); }

  // Forms: each field name becomes one line of the message.
  document.querySelectorAll('form[data-wa]').forEach(function (form) {
    var status = form.querySelector('.status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var lines = [form.dataset.wa];
      new FormData(form).forEach(function (v, k) { if (String(v).trim()) lines.push(k + ': ' + v); });
      openWa(lines.join('\n'));
      if (status) { status.classList.remove('err'); status.textContent = 'WhatsApp opened with your details. Press send there to finish.'; }
    });
  });

  // Steppers: buttons with data-step change the quantity field next to them.
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var input = b.parentNode.querySelector('input');
      input.value = Math.max(0, (parseInt(input.value, 10) || 0) + Number(b.dataset.step));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });

  // Order list: quantity fields with data-name and data-price.
  var order = document.querySelector('[data-order]');
  if (order) {
    var totalEl = order.querySelector('.total');
    var status = order.querySelector('.status');
    var items = [];
    function calc() {
      var total = 0; items = [];
      order.querySelectorAll('input.qty').forEach(function (i) {
        var q = Math.max(0, parseInt(i.value, 10) || 0);
        if (q) { total += q * Number(i.dataset.price); items.push(q + ' x ' + i.dataset.name + ' (' + naira(q * Number(i.dataset.price)) + ')'); }
      });
      totalEl.textContent = naira(total);
      return total;
    }
    order.addEventListener('input', calc);
    calc();
    order.querySelector('.send').addEventListener('click', function () {
      var total = calc();
      if (!items.length) { status.classList.add('err'); status.textContent = 'Add a quantity to at least one item first.'; return; }
      status.classList.remove('err');
      status.textContent = 'WhatsApp opened with your order. Press send there to finish.';
      openWa(order.dataset.order + '\n' + items.join('\n') + '\nTotal: ' + naira(total));
    });
  }

  // Footer year.
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

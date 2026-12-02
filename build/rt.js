/* BM & Asociados: render mínimo de plantillas + morph del DOM */
(function (root) {
  function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function get(scope, p) {
    if (p === 'true') return true;
    if (p === 'false') return false;
    var o = scope;
    p.split('.').forEach(function (k) { o = o == null ? undefined : o[k]; });
    return o;
  }
  function fill(s, scope) {
    return s.replace(/\{\{\s*([\w$.]+)\s*\}\}/g, function (m, p) { var v = get(scope, p); return v == null ? '' : esc(v); });
  }
  function bmRender(tpl, vals) {
    tpl = tpl.replace(/<sc-for list="\{\{\s*(\w+)\s*\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, function (m, list, as, body) {
      var re = new RegExp('onClick="\\{\\{\\s*' + as + '\\.(\\w+)\\s*\\}\\}"', 'g');
      return (vals[list] || []).map(function (it, i) {
        var sc = Object.assign({}, vals); sc[as] = it; sc.$index = i;
        return fill(body.replace(re, 'data-click="' + list + '.' + i + '.$1"'), sc);
      }).join('');
    });
    tpl = tpl.replace(/<sc-if value="\{\{\s*(\w+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, function (m, k, body) { return vals[k] ? body : ''; });
    return fill(tpl, vals);
  }
  root.bmRender = bmRender;
  if (typeof module !== 'undefined') { module.exports = bmRender; return; }

  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b.cloneNode(true)); return; }
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    for (var i = 0; i < b.attributes.length; i++) {
      var at = b.attributes[i];
      if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    }
    var ac = a.childNodes, bc = b.childNodes;
    if (ac.length !== bc.length) { a.innerHTML = b.innerHTML; return; }
    for (var j = 0; j < ac.length; j++) morph(ac[j], bc[j]);
  }

  var rerender = function () {};
  root.DCLogic = function DCLogic(props) { this.props = props || {}; this.state = {}; };
  root.DCLogic.prototype.setState = function (s) { Object.assign(this.state, s); rerender(); };

  root.bmBoot = function (Component) {
    var app = document.getElementById('app');
    var tpl = document.getElementById('tpl').textContent;
    var inst = new Component({}), vals;
    rerender = function () {
      vals = inst.renderVals();
      var t = document.createElement('div');
      t.innerHTML = bmRender(tpl, vals);
      morph(app, t);
    };
    rerender();
    if (inst.componentDidMount) inst.componentDidMount();
    app.addEventListener('click', function (e) {
      var el = e.target.closest('[data-click]');
      if (!el) return;
      var f = get(vals, el.getAttribute('data-click'));
      if (typeof f === 'function') f();
    });

    /* aparición al hacer scroll */
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.setAttribute('data-in', ''); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    var secs = app.querySelectorAll('section');
    for (var s = 1; s < secs.length; s++) {
      var kids = secs[s].children;
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].getBoundingClientRect().top < window.innerHeight) continue;
        kids[k].setAttribute('data-rv', String(Math.min(k, 3)));
        io.observe(kids[k]);
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

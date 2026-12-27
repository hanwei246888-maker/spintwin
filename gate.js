/* 邀請制入口：從連結 #k-… 取得解鎖碼，在瀏覽器內解密網站程式。解鎖碼只留在這台裝置。 */
(function () {
  var K = 'spintwin:invite', app = document.currentScript.dataset.app, root = document.getElementById('root');
  var pick = function (s) { var m = /k-([0-9a-f]{32})(?![0-9a-f])/i.exec(s || ''); return m && m[1].toLowerCase(); };
  var read = function () { try { return localStorage.getItem(K); } catch (e) { return null; } };
  function ask(msg) {
    root.innerHTML = '<main style="max-width:26rem;margin:0 auto;padding:18vh 20px 40px"><p style="margin:0;font-weight:700;color:var(--t-blue)">SpinTwin 拍跡</p><h1 style="margin:.3em 0 .5em">這是邀請制試用</h1><p id="g-msg" role="status"></p><form id="g-f" style="display:grid;gap:10px;margin-top:20px"><label for="g-in" style="font-weight:600">邀請連結</label><input id="g-in" autocomplete="off" placeholder="把收到的連結貼在這裡"><button class="btn btn-p">開啟</button></form></main>';
    document.getElementById('g-msg').textContent = msg;
    document.getElementById('g-f').onsubmit = function (e) { e.preventDefault(); var k = pick(document.getElementById('g-in').value); if (k) open(k, true); else document.getElementById('g-msg').textContent = '這不是有效的邀請連結，請貼上完整的連結。'; };
  }
  function open(k, fresh) {
    if (!self.crypto || !crypto.subtle || !self.DecompressionStream) { ask('這個瀏覽器版本太舊，請更新系統或改用新版 Chrome、Safari。'); return; }
    root.innerHTML = '<p role="status" style="padding:40vh 0 0;text-align:center">載入中…</p>';
    var raw = Uint8Array.from(k.match(/../g), function (h) { return parseInt(h, 16); });
    fetch(app).then(function (r) { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); }, function () { throw new Error('net'); }).then(function (b) {
      return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)); });
    }).then(function (z) { return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }).then(function (js) {
      try { localStorage.setItem(K, k); } catch (e) { /* 無痕模式：下次要重新點連結 */ }
      if (pick(location.hash)) history.replaceState(null, '', location.pathname + '#home');
      root.innerHTML = ''; var s = document.createElement('script'); s.textContent = js; document.body.appendChild(s);
    }).catch(function (e) {
      if (e.message === 'net') { ask('載入失敗，請檢查網路後重新整理。'); return; }
      if (!fresh) try { localStorage.removeItem(K); } catch (x) { /* 略過 */ }
      ask('這個邀請連結已失效，請向韓欣諺教練索取新的連結。');
    });
  }
  var h = pick(location.hash), k = h || read();
  if (k) open(k, !!h); else ask('請用韓欣諺教練傳給你的連結開啟。');
  addEventListener('hashchange', function () { var n = pick(location.hash); if (n) location.reload(); });
})();

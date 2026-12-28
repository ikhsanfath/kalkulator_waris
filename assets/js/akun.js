/* Gerbang akun: tamu tidak menyimpan data; pengguna login menyimpan data per akun. Muat paling awal di <head>. */
(function () {
  'use strict';
  var me = document.currentScript.src, root = me.replace(/assets\/js\/akun\.js.*$/, '');
  var P = Storage.prototype, get = P.getItem, set = P.setItem, del = P.removeItem, ls, uid = null;
  try { ls = window.localStorage; var s = JSON.parse(get.call(ls, 'sb-pyjxxavbdewayhmxopjz-auth-token')); var u = s && s.user;
    if (u && u.user_metadata && u.user_metadata.setuju_privasi) uid = u.id;
    else if (u && !/\/(akun|privasi)\//.test(location.pathname)) location.replace(root + 'akun/'); } catch (e) {}
  window.UVUID = uid;
  var bebas = /^(sb-|u:|uv-fav$|loc$)/, mem = {};
  function data(o, k) { return o === ls && !bebas.test(k); }
  P.getItem = function (k) { if (!data(this, k)) return get.call(this, k); return uid ? get.call(this, 'u:' + uid + ':' + k) : (k in mem ? mem[k] : null); };
  P.setItem = function (k, v) { if (!data(this, k)) return set.call(this, k, v); if (uid) set.call(this, 'u:' + uid + ':' + k, v); else mem[k] = String(v); };
  P.removeItem = function (k) { if (!data(this, k)) return del.call(this, k); if (uid) del.call(this, 'u:' + uid + ':' + k); else delete mem[k]; };
  /* Pindahkan data lama di perangkat ini ke akun yang pertama kali masuk */
  if (uid && ls) Object.keys(ls).filter(function (k) { return !bebas.test(k); }).forEach(function (k) {
    if (get.call(ls, 'u:' + uid + ':' + k) === null) { set.call(ls, 'u:' + uid + ':' + k, get.call(ls, k)); del.call(ls, k); }
  });
  if (!uid) {
    if (window.indexedDB) { var buka = indexedDB.open; indexedDB.open = function (n) { if (n === 'undangan') throw new Error('tamu'); return buka.apply(indexedDB, arguments); }; }
    if (/\/(haid|waris|wedding|wedding-talk|undangan)\//.test(location.pathname)) addEventListener('DOMContentLoaded', function () {
      var d = document.createElement('div'), bar = document.getElementById('uv-bar');
      d.style.cssText = 'background:#fff3d6;color:#5a3d00;text-align:center;padding:9px 14px;font:600 14px/1.5 system-ui,sans-serif';
      d.innerHTML = 'Mode tamu: data tidak tersimpan. <a style="color:#0a4a44" href="' + root + 'akun/">Daftar atau masuk</a>';
      if (bar) bar.after(d); else document.body.prepend(d);
    });
  }
})();

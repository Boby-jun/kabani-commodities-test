/* DEMO MODE for the TEST site only (never copied to the live site).
   Replaces the calls to Google's Firestore with a small fake that keeps sample data in THIS browser (localStorage).
   No Firebase, no sign-in, no emails. Anything you add in the test admin shows on the test Commodities page, and
   a request sent from the test "Make a request" form lands in the test admin Requests tab.
   ?demo-reset puts the sample data back. */
(function () {
  var LISTINGS = 'kabani-demo', REQUESTS = 'kabani-test-requests';
  try { if (/[?&]demo-reset\b/.test(location.search)) { localStorage.removeItem(LISTINGS); localStorage.removeItem(REQUESTS); } } catch (e) { /* storage blocked */ }

  function iso(daysAgo) { var d = new Date(Date.now() - daysAgo * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function seed() {
    var rows = [
      { type: 'supply', commodity: 'coffee', origin: 'Kenya', volume: '40 t per month', quality: 'Arabica AA, screen 17+', when: 'October to December', incoterms: 'FOB, CIF', docs: 'export-licence:g,phyto:g,coa:o,fairtrade:r', details: 'Washed, FAQ grade. Cupping samples can be sent on request.', added: iso(0) },
      { type: 'supply', commodity: 'macadamia', origin: 'Kenya', volume: '1 container per month', quality: 'Style 1 kernels', when: 'Flexible', incoterms: 'FOB, CIF', docs: 'export-licence:g,export-permit:o,phyto:o,coa:g,aflatoxin:r,haccp:r,globalgap:r,title:g,warehouse-receipt:o', details: 'Sample listing for the test site.', added: iso(3) },
      { type: 'supply', commodity: 'avocado', origin: 'Tanzania', volume: '1 container weekly', quality: 'Hass, size 18 to 22', when: 'April to September', incoterms: 'FCA, FOB', docs: 'phyto:o,globalgap:g', details: 'Packed in 4 kg cartons, palletised.', added: iso(9) },
      { type: 'demand', commodity: 'coffee', origin: 'Ethiopia', volume: '2 containers', quality: 'Arabica, specialty grade', when: 'Q1 2027', port: 'Rotterdam', country: 'Netherlands', incoterms: 'CIF, CIP', docs: 'coa,phyto,cert-origin,ico-cert,fairtrade', details: 'Buyer wants samples approved before contract.', added: iso(1) },
      { type: 'demand', commodity: 'urea', origin: '', volume: '5,000 t', quality: '46% nitrogen, granular', when: 'March 2027', port: 'Mombasa', country: 'Kenya', incoterms: 'CFR, CIF', docs: 'coa,sds', details: 'Bagged in 50 kg, or bulk. Origin open.', added: iso(20) }
    ];
    rows.forEach(function (r, i) { r.id = 'd' + (i + 1); });
    return rows;
  }
  function listings() {
    var rows = null; try { rows = JSON.parse(localStorage.getItem(LISTINGS) || 'null'); } catch (e) { rows = null; }
    if (!rows || !rows.length) { rows = seed(); try { localStorage.setItem(LISTINGS, JSON.stringify(rows)); } catch (e) { /* ignore */ } }
    return rows;
  }
  listings(); // seed straight away so the public page and the admin agree from the first visit

  function toDoc(r) { var f = {}; Object.keys(r).forEach(function (k) { if (typeof r[k] === 'string') f[k] = { stringValue: r[k] }; }); return { name: 'test/' + r.id, fields: f }; }
  function fromFields(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { var v = f[k]; o[k] = v.stringValue !== undefined ? v.stringValue : v.timestampValue !== undefined ? v.timestampValue : ''; }); return o; }
  function json(body, status) { return Promise.resolve({ ok: !status || status < 400, status: status || 200, json: function () { return Promise.resolve(body); } }); }

  var realFetch = window.fetch;
  window.fetch = function (url, opts) {
    var u = String(url);
    if (u.indexOf('firestore.googleapis.com') < 0) return realFetch.apply(this, arguments);
    if (opts && opts.method === 'POST' && u.indexOf('/submissions') > -1) {   // "Make a request" form
      var req = fromFields(JSON.parse(opts.body).fields); req.id = 't' + Date.now(); req.status = 'pending';
      var all = []; try { all = JSON.parse(localStorage.getItem(REQUESTS) || '[]'); } catch (e) { all = []; }
      all.push(req); try { localStorage.setItem(REQUESTS, JSON.stringify(all)); } catch (e) { /* ignore */ }
      return json({ name: 'test/' + req.id });
    }
    if (u.indexOf('/meta/') > -1) return json({ fields: { updatedAt: { timestampValue: new Date().toISOString() } } });
    if (u.indexOf('/listings') > -1) return json({ documents: listings().map(toDoc) });
    return json({}, 404);
  };
})();

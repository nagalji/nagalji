// ====== CODE DEFAULTS (YAHAN APNA ADMIN PIN ZAROOR BADLEIN) ======
    var DEFAULT_CONFIG = {
      adminPin: "1234",
      shopName: "My Print Shop",
      upiId: "yourname@okicici",
      whatsappNumber: "919876543210",
      lat: 26.1445,
      lng: 91.7362,
      openHour: 9,
      closeHour: 21,
      etaMinutes: 15,
      passportSetCount: 8,
      doubleSideOffPercent: 10,
      rates: {
        bwA4: 2,
        colA4: 10,
        bwA3: 8,
        colA3: 25,
        photo4x6: 15,
        photoA4: 40,
        lamA4: 20,
        lamA3: 45,
        bindSpiral: 35,
        bindSoft: 50
      },
      slabs: [
        { minPages: 20, offPercent: 10 },
        { minPages: 50, offPercent: 20 }
      ]
    };

    var STORAGE_KEY_CONFIG = "scanprint_admin_config_v2";
    var STORAGE_KEY_ORDERS = "scanprint_recent_orders_v2";
    // ===============================================================

    function cloneDefaults() {
      return {
        adminPin: DEFAULT_CONFIG.adminPin,
        shopName: DEFAULT_CONFIG.shopName,
        upiId: DEFAULT_CONFIG.upiId,
        whatsappNumber: DEFAULT_CONFIG.whatsappNumber,
        lat: DEFAULT_CONFIG.lat,
        lng: DEFAULT_CONFIG.lng,
        openHour: DEFAULT_CONFIG.openHour,
        closeHour: DEFAULT_CONFIG.closeHour,
        etaMinutes: DEFAULT_CONFIG.etaMinutes,
        passportSetCount: DEFAULT_CONFIG.passportSetCount,
        doubleSideOffPercent: DEFAULT_CONFIG.doubleSideOffPercent,
        rates: {
          bwA4: DEFAULT_CONFIG.rates.bwA4,
          colA4: DEFAULT_CONFIG.rates.colA4,
          bwA3: DEFAULT_CONFIG.rates.bwA3,
          colA3: DEFAULT_CONFIG.rates.colA3,
          photo4x6: DEFAULT_CONFIG.rates.photo4x6,
          photoA4: DEFAULT_CONFIG.rates.photoA4,
          lamA4: DEFAULT_CONFIG.rates.lamA4,
          lamA3: DEFAULT_CONFIG.rates.lamA3,
          bindSpiral: DEFAULT_CONFIG.rates.bindSpiral,
          bindSoft: DEFAULT_CONFIG.rates.bindSoft
        },
        slabs: [
          { minPages: DEFAULT_CONFIG.slabs[0].minPages, offPercent: DEFAULT_CONFIG.slabs[0].offPercent },
          { minPages: DEFAULT_CONFIG.slabs[1].minPages, offPercent: DEFAULT_CONFIG.slabs[1].offPercent }
        ]
      };
    }

    function normalizeConfig(parsed) {
      var cfg = cloneDefaults();
      if (!parsed || typeof parsed !== "object") return cfg;
      if (parsed.adminPin && String(parsed.adminPin).trim().length >= 4) {
        cfg.adminPin = String(parsed.adminPin).trim();
      }
      if (parsed.shopName) cfg.shopName = String(parsed.shopName);
      if (parsed.upiId) cfg.upiId = String(parsed.upiId);
      if (parsed.whatsappNumber) cfg.whatsappNumber = String(parsed.whatsappNumber);
      if (typeof parsed.lat === "number" && isFinite(parsed.lat)) cfg.lat = parsed.lat;
      if (typeof parsed.lng === "number" && isFinite(parsed.lng)) cfg.lng = parsed.lng;
      if (typeof parsed.openHour === "number") cfg.openHour = parsed.openHour;
      if (typeof parsed.closeHour === "number") cfg.closeHour = parsed.closeHour;
      if (typeof parsed.etaMinutes === "number" && parsed.etaMinutes >= 1) {
        cfg.etaMinutes = parsed.etaMinutes;
      }
      if (typeof parsed.passportSetCount === "number" && parsed.passportSetCount >= 1) {
        cfg.passportSetCount = parsed.passportSetCount;
      }
      if (typeof parsed.doubleSideOffPercent === "number") {
        cfg.doubleSideOffPercent = Math.max(0, Math.min(90, parsed.doubleSideOffPercent));
      }
      if (parsed.rates) {
        Object.keys(cfg.rates).forEach(function(k) {
          if (typeof parsed.rates[k] === "number" && parsed.rates[k] >= 0) {
            cfg.rates[k] = parsed.rates[k];
          }
        });
      }
      if (Array.isArray(parsed.slabs) && parsed.slabs.length >= 2) {
        cfg.slabs = [
          { minPages: Math.max(1, Number(parsed.slabs[0].minPages) || 20), offPercent: Math.max(0, Math.min(90, Number(parsed.slabs[0].offPercent) || 0)) },
          { minPages: Math.max(1, Number(parsed.slabs[1].minPages) || 50), offPercent: Math.max(0, Math.min(90, Number(parsed.slabs[1].offPercent) || 0)) }
        ];
      }
      return cfg;
    }

    function loadActiveConfig() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY_CONFIG);
        if (raw) {
          return normalizeConfig(JSON.parse(raw));
        }
      } catch (e) {}
      return cloneDefaults();
    }

    function saveActiveConfig(cfg) {
      try {
        localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
      } catch (e) {}
    }

    var SHOP_CONFIG = loadActiveConfig();
    var adminUnlocked = false;
    var osmMap = null;
    var osmMarker = null;

    var docFileInput = document.getElementById("docFile");
    var fileStatusEl = document.getElementById("fileStatus");
    var serviceSelect = document.getElementById("serviceType");
    var pageModeSelect = document.getElementById("pageMode");
    var rangeBoxEl = document.getElementById("rangeBox");
    var pageRangeInput = document.getElementById("pageRangeInput");
    var rangeStatusEl = document.getElementById("rangeStatus");
    var pageInput = document.getElementById("pageCount");
    var copyInput = document.getElementById("copyCount");
    var sideSelect = document.getElementById("printSide");
    var lamSelect = document.getElementById("laminationType");
    var bindSelect = document.getElementById("bindingType");
    var printNoteInput = document.getElementById("printNote");

    var rateCardBtn = document.getElementById("rateCardBtn");
    var rateCardBox = document.getElementById("rateCardBox");
    var recentOrdersBtn = document.getElementById("recentOrdersBtn");
    var recentOrdersBox = document.getElementById("recentOrdersBox");
    var adminPanelBtn = document.getElementById("adminPanelBtn");
    var adminPanelBox = document.getElementById("adminPanelBox");

    var presetPassportBtn = document.getElementById("presetPassportBtn");
    var presetIdBtn = document.getElementById("presetIdBtn");
    var copyUpiBtn = document.getElementById("copyUpiBtn");
    var copySummaryBtn = document.getElementById("copySummaryBtn");
    var shareOrderBtn = document.getElementById("shareOrderBtn");
    var paidConfirmCheck = document.getElementById("paidConfirmCheck");
    var slipCard = document.getElementById("slipCard");
    var slipDetailsEl = document.getElementById("slipDetails");
    var printSlipBtn = document.getElementById("printSlipBtn");
    var newOrderBtn = document.getElementById("newOrderBtn");

    var printCostDisplay = document.getElementById("printCostDisplay");
    var discPercentDisplay = document.getElementById("discPercentDisplay");
    var discAmountDisplay = document.getElementById("discAmountDisplay");
    var lamCostDisplay = document.getElementById("lamCostDisplay");
    var bindCostDisplay = document.getElementById("bindCostDisplay");
    var totalDisplay = document.getElementById("totalDisplay");

    var detectedPdfTotalPages = null;
    var selectedFileNamesText = "Not selected";
    var currentToken = "";
    var latestOrderText = "";

    function initOrUpdateOsmMap() {
      var lat = SHOP_CONFIG.lat;
      var lng = SHOP_CONFIG.lng;
      document.getElementById("osmCoordsLabel").textContent = "Lat: " + lat.toFixed(4) + ", Lng: " + lng.toFixed(4);
      document.getElementById("osmExternalLink").setAttribute(
        "href",
        "https://www.openstreetmap.org/?mlat=" + encodeURIComponent(lat) + "&mlon=" + encodeURIComponent(lng) + "#map=16/" + encodeURIComponent(lat) + "/" + encodeURIComponent(lng)
      );

      if (!window.L) return;
      if (!osmMap) {
        osmMap = L.map("osmMap").setView([lat, lng], 16);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19
        }).addTo(osmMap);
        osmMarker = L.marker([lat, lng]).addTo(osmMap).bindPopup(SHOP_CONFIG.shopName).openPopup();
      } else {
        osmMap.setView([lat, lng], 16);
        if (osmMarker) {
          osmMarker.setLatLng([lat, lng]).setPopupContent(SHOP_CONFIG.shopName);
        }
      }
    }

    function selectOptionByValue(selectEl, targetValue) {
      for (var i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === targetValue) {
          selectEl.selectedIndex = i;
          return true;
        }
      }
      return false;
    }

    function updateShopStatusBadge() {
      var badge = document.getElementById("shopStatusBadge");
      var hr = new Date().getHours();
      var isOpen = hr >= SHOP_CONFIG.openHour && hr < SHOP_CONFIG.closeHour;
      if (isOpen) {
        badge.className = "status-badge status-open";
        badge.textContent = "Counter Open (" + SHOP_CONFIG.openHour + ":00 - " + SHOP_CONFIG.closeHour + ":00)";
      } else {
        badge.className = "status-badge status-closed";
        badge.textContent = "Counter Closed (" + SHOP_CONFIG.openHour + ":00 - " + SHOP_CONFIG.closeHour + ":00)";
      }
    }

    function addRateRow(ulEl, labelText, valueText) {
      var li = document.createElement("li");
      var s1 = document.createElement("span");
      var s2 = document.createElement("span");
      s1.textContent = labelText;
      s2.className = "rate-val";
      s2.textContent = valueText;
      li.appendChild(s1);
      li.appendChild(s2);
      ulEl.appendChild(li);
    }

    function populateRateCard() {
      var servicesUl = document.getElementById("rateServicesList");
      var offersUl = document.getElementById("rateOffersList");
      var addonsUl = document.getElementById("rateAddonsList");

      servicesUl.innerHTML = "";
      offersUl.innerHTML = "";
      addonsUl.innerHTML = "";

      for (var i = 0; i < serviceSelect.options.length; i++) {
        var opt = serviceSelect.options[i];
        var rate = opt.getAttribute("data-rate");
        var unit = opt.getAttribute("data-unit") || "page";
        addRateRow(servicesUl, opt.value, "₹" + rate + " / " + unit);
      }

      for (var s = 0; s < sideSelect.options.length; s++) {
        var sOpt = sideSelect.options[s];
        var factor = parseFloat(sOpt.getAttribute("data-factor") || "1");
        var sideNote = factor < 1 ? (Math.round((1 - factor) * 100) + "% off print") : "Standard";
        addRateRow(offersUl, sOpt.value, sideNote);
      }

      var sortedSlabs = SHOP_CONFIG.slabs.slice().sort(function(a, b) { return a.minPages - b.minPages; });
      for (var b = 0; b < sortedSlabs.length; b++) {
        addRateRow(offersUl, sortedSlabs[b].minPages + "+ pages", sortedSlabs[b].offPercent + "% off print");
      }

      for (var l = 0; l < lamSelect.options.length; l++) {
        var lOpt = lamSelect.options[l];
        var lamVal = parseFloat(lOpt.getAttribute("data-lam") || "0");
        addRateRow(addonsUl, "Lamination: " + lOpt.value, lamVal > 0 ? ("₹" + lamVal + " / sheet") : "₹0");
      }

      for (var k = 0; k < bindSelect.options.length; k++) {
        var kOpt = bindSelect.options[k];
        var bindVal = parseFloat(kOpt.getAttribute("data-bind") || "0");
        addRateRow(addonsUl, kOpt.value, bindVal > 0 ? ("₹" + bindVal + " / copy") : "₹0");
      }

      var pTotal = Math.ceil(SHOP_CONFIG.passportSetCount * SHOP_CONFIG.rates.photo4x6);
      addRateRow(addonsUl, "Preset: Passport Set (" + SHOP_CONFIG.passportSetCount + " pcs)", "₹" + pTotal);
      addRateRow(addonsUl, "Estimated Turnaround", "~" + SHOP_CONFIG.etaMinutes + " mins");
    }

    function applyConfigToUI() {
      var prevService = serviceSelect.value;
      var prevSide = sideSelect.value;
      var prevLam = lamSelect.value;
      var prevBind = bindSelect.value;

      document.getElementById("shopHeading").textContent = SHOP_CONFIG.shopName + " — Scan & Print";
      document.getElementById("slipShopTitle").textContent = SHOP_CONFIG.shopName + " — Order Slip";
      document.getElementById("presetPassportBtn").textContent = "Passport Photo Set (" + SHOP_CONFIG.passportSetCount + " pcs)";
      document.getElementById("etaBadge").textContent = "Est. Ready: ~" + SHOP_CONFIG.etaMinutes + " mins";
      updateShopStatusBadge();
      initOrUpdateOsmMap();

      var r = SHOP_CONFIG.rates;
      var sOpts = serviceSelect.options;
      sOpts[0].setAttribute("data-rate", r.bwA4);
      sOpts[0].textContent = "A4 Black & White (₹" + r.bwA4 + " / page)";
      sOpts[1].setAttribute("data-rate", r.colA4);
      sOpts[1].textContent = "A4 Colour (₹" + r.colA4 + " / page)";
      sOpts[2].setAttribute("data-rate", r.bwA3);
      sOpts[2].textContent = "A3 Black & White (₹" + r.bwA3 + " / page)";
      sOpts[3].setAttribute("data-rate", r.colA3);
      sOpts[3].textContent = "A3 Colour (₹" + r.colA3 + " / page)";
      sOpts[4].setAttribute("data-rate", r.photo4x6);
      sOpts[4].textContent = "Photo Paper 4x6 Glossy (₹" + r.photo4x6 + " / photo)";
      sOpts[5].setAttribute("data-rate", r.photoA4);
      sOpts[5].textContent = "Photo Paper A4 Glossy (₹" + r.photoA4 + " / sheet)";

      var dsFactor = Math.max(0.1, (100 - SHOP_CONFIG.doubleSideOffPercent) / 100);
      sideSelect.options[1].setAttribute("data-factor", dsFactor.toFixed(2));
      sideSelect.options[1].textContent = "Double Sided (" + SHOP_CONFIG.doubleSideOffPercent + "% off)";

      lamSelect.options[1].setAttribute("data-lam", r.lamA4);
      lamSelect.options[1].textContent = "A4 / Photo Lamination (₹" + r.lamA4 + "/sheet)";
      lamSelect.options[2].setAttribute("data-lam", r.lamA3);
      lamSelect.options[2].textContent = "A3 Lamination (₹" + r.lamA3 + "/sheet)";

      bindSelect.options[1].setAttribute("data-bind", r.bindSpiral);
      bindSelect.options[1].textContent = "Spiral Binding (₹" + r.bindSpiral + " / copy)";
      bindSelect.options[2].setAttribute("data-bind", r.bindSoft);
      bindSelect.options[2].textContent = "Soft Binding (₹" + r.bindSoft + " / copy)";

      selectOptionByValue(serviceSelect, prevService);
      selectOptionByValue(sideSelect, prevSide);
      selectOptionByValue(lamSelect, prevLam);
      selectOptionByValue(bindSelect, prevBind);

      var sortedSlabs = SHOP_CONFIG.slabs.slice().sort(function(a, b) { return a.minPages - b.minPages; });
      document.getElementById("slabInfo").textContent =
        "Bulk Offer: " + sortedSlabs[0].minPages + "+ pages par " + sortedSlabs[0].offPercent + "% off | " +
        sortedSlabs[1].minPages + "+ pages par " + sortedSlabs[1].offPercent + "% off (Print charges par)";

      populateRateCard();
      updateBill();
    }

    function fillAdminInputsFromConfig() {
      document.getElementById("cfgShopName").value = SHOP_CONFIG.shopName;
      document.getElementById("cfgUpiId").value = SHOP_CONFIG.upiId;
      document.getElementById("cfgWhatsapp").value = SHOP_CONFIG.whatsappNumber;
      document.getElementById("cfgPassportCount").value = SHOP_CONFIG.passportSetCount;
      document.getElementById("cfgLat").value = SHOP_CONFIG.lat;
      document.getElementById("cfgLng").value = SHOP_CONFIG.lng;
      document.getElementById("cfgOpenHour").value = SHOP_CONFIG.openHour;
      document.getElementById("cfgCloseHour").value = SHOP_CONFIG.closeHour;
      document.getElementById("cfgEtaMins").value = SHOP_CONFIG.etaMinutes;

      document.getElementById("rateBwA4").value = SHOP_CONFIG.rates.bwA4;
      document.getElementById("rateColA4").value = SHOP_CONFIG.rates.colA4;
      document.getElementById("rateBwA3").value = SHOP_CONFIG.rates.bwA3;
      document.getElementById("rateColA3").value = SHOP_CONFIG.rates.colA3;
      document.getElementById("ratePhoto4x6").value = SHOP_CONFIG.rates.photo4x6;
      document.getElementById("ratePhotoA4").value = SHOP_CONFIG.rates.photoA4;

      document.getElementById("cfgDoubleDisc").value = SHOP_CONFIG.doubleSideOffPercent;
      document.getElementById("cfgSlab1Pages").value = SHOP_CONFIG.slabs[0].minPages;
      document.getElementById("cfgSlab1Off").value = SHOP_CONFIG.slabs[0].offPercent;
      document.getElementById("cfgSlab2Pages").value = SHOP_CONFIG.slabs[1].minPages;
      document.getElementById("cfgSlab2Off").value = SHOP_CONFIG.slabs[1].offPercent;

      document.getElementById("rateLamA4").value = SHOP_CONFIG.rates.lamA4;
      document.getElementById("rateLamA3").value = SHOP_CONFIG.rates.lamA3;
      document.getElementById("rateBindSpiral").value = SHOP_CONFIG.rates.bindSpiral;
      document.getElementById("rateBindSoft").value = SHOP_CONFIG.rates.bindSoft;
      document.getElementById("cfgNewPin").value = "";
    }

    function closeAllPanels(exceptEl) {
      var panels = [rateCardBox, recentOrdersBox, adminPanelBox];
      var btns = [rateCardBtn, recentOrdersBtn, adminPanelBtn];
      for (var i = 0; i < panels.length; i++) {
        if (panels[i] !== exceptEl) {
          panels[i].className = panels[i] === adminPanelBox ? "panel-box admin-panel" : "panel-box";
          btns[i].setAttribute("aria-expanded", "false");
        }
      }
    }

    rateCardBtn.addEventListener("click", function() {
      var isOpen = rateCardBox.className.indexOf("open") !== -1;
      closeAllPanels(rateCardBox);
      if (isOpen) {
        rateCardBox.className = "panel-box";
        rateCardBtn.setAttribute("aria-expanded", "false");
      } else {
        populateRateCard();
        rateCardBox.className = "panel-box open";
        rateCardBtn.setAttribute("aria-expanded", "true");
      }
    });

    function getOrdersList() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_ORDERS) || "[]");
      } catch (e) {
        return [];
      }
    }

    function saveOrdersList(list) {
      try {
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(list));
      } catch (e) {}
    }

    function renderRecentOrders() {
      var listEl = document.getElementById("recentOrdersList");
      var summaryBar = document.getElementById("ordersSummaryBar");
      listEl.innerHTML = "";
      var orders = getOrdersList();

      var sumAmt = 0;
      for (var k = 0; k < orders.length; k++) {
        sumAmt += Number(orders[k].total || 0);
      }
      summaryBar.textContent = "Recent Orders: " + orders.length + " | Total Value: ₹" + sumAmt;

      if (!orders.length) {
        var emptyLi = document.createElement("li");
        emptyLi.className = "log-item";
        emptyLi.textContent = "Abhi tak koi order generate nahi hua hai.";
        listEl.appendChild(emptyLi);
        return;
      }

      for (var i = 0; i < orders.length; i++) {
        var o = orders[i];
        var isPrinted = o.status === "Printed";
        var li = document.createElement("li");
        li.className = "log-item";

        var infoDiv = document.createElement("div");
        infoDiv.innerHTML = "<strong>" + o.token + "</strong> — " + o.name + " | ₹" + o.total +
                            "<br/><span>" + o.service + " (" + o.pages + "p x " + o.copies + "c) • " + o.time + "</span>";

        var toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "status-chip " + (isPrinted ? "chip-printed" : "chip-pending");
        toggleBtn.textContent = isPrinted ? "Printed" : "Pending";
        toggleBtn.setAttribute("data-idx", i);
        toggleBtn.addEventListener("click", function(ev) {
          var idx = parseInt(ev.currentTarget.getAttribute("data-idx"), 10);
          var arr = getOrdersList();
          if (arr[idx]) {
            arr[idx].status = arr[idx].status === "Printed" ? "Pending" : "Printed";
            saveOrdersList(arr);
            renderRecentOrders();
          }
        });

        li.appendChild(infoDiv);
        li.appendChild(toggleBtn);
        listEl.appendChild(li);
      }
    }

    function recordOrderToHistory(tokenText, custName, service, pages, copies, totalAmount) {
      var orders = getOrdersList();
      orders.unshift({
        token: tokenText,
        name: custName,
        service: service,
        pages: pages,
        copies: copies,
        total: totalAmount,
        status: "Pending",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      });
      if (orders.length > 12) orders = orders.slice(0, 12);
      saveOrdersList(orders);
    }

    recentOrdersBtn.addEventListener("click", function() {
      var isOpen = recentOrdersBox.className.indexOf("open") !== -1;
      closeAllPanels(recentOrdersBox);
      if (isOpen) {
        recentOrdersBox.className = "panel-box";
        recentOrdersBtn.setAttribute("aria-expanded", "false");
      } else {
        renderRecentOrders();
        recentOrdersBox.className = "panel-box open";
        recentOrdersBtn.setAttribute("aria-expanded", "true");
      }
    });

    document.getElementById("clearOrdersBtn").addEventListener("click", function() {
      try { localStorage.removeItem(STORAGE_KEY_ORDERS); } catch (e) {}
      renderRecentOrders();
    });

    adminPanelBtn.addEventListener("click", function() {
      var isOpen = adminPanelBox.className.indexOf("open") !== -1;
      closeAllPanels(adminPanelBox);
      if (isOpen) {
        adminPanelBox.className = "panel-box admin-panel";
        adminPanelBtn.setAttribute("aria-expanded", "false");
      } else {
        adminPanelBox.className = "panel-box admin-panel open";
        adminPanelBtn.setAttribute("aria-expanded", "true");
        document.getElementById("adminLockView").style.display = adminUnlocked ? "none" : "block";
        document.getElementById("adminEditorView").style.display = adminUnlocked ? "block" : "none";
        if (adminUnlocked) fillAdminInputsFromConfig();
      }
    });

    document.getElementById("unlockAdminBtn").addEventListener("click", function() {
      var pinVal = document.getElementById("adminPinInput").value.trim();
      var msgEl = document.getElementById("adminLockMsg");
      if (pinVal === SHOP_CONFIG.adminPin) {
        adminUnlocked = true;
        msgEl.textContent = "";
        document.getElementById("adminPinInput").value = "";
        document.getElementById("adminLockView").style.display = "none";
        document.getElementById("adminEditorView").style.display = "block";
        fillAdminInputsFromConfig();
      } else {
        msgEl.className = "admin-msg err";
        msgEl.textContent = "Galat PIN — dobara try karein.";
      }
    });

    document.getElementById("lockAdminBtn").addEventListener("click", function() {
      adminUnlocked = false;
      document.getElementById("adminEditorView").style.display = "none";
      document.getElementById("adminLockView").style.display = "block";
      document.getElementById("adminSaveMsg").textContent = "";
    });

    document.getElementById("exportJsonBtn").addEventListener("click", function() {
      var box = document.getElementById("cfgJsonBox");
      box.value = JSON.stringify(SHOP_CONFIG, null, 2);
      var saveMsg = document.getElementById("adminSaveMsg");
      saveMsg.className = "admin-msg ok";
      saveMsg.textContent = "Current settings JSON box mein export ho gayi hain.";
    });

    document.getElementById("importJsonBtn").addEventListener("click", function() {
      var box = document.getElementById("cfgJsonBox");
      var saveMsg = document.getElementById("adminSaveMsg");
      try {
        var parsed = JSON.parse(box.value.trim());
        SHOP_CONFIG = normalizeConfig(parsed);
        saveActiveConfig(SHOP_CONFIG);
        fillAdminInputsFromConfig();
        applyConfigToUI();
        saveMsg.className = "admin-msg ok";
        saveMsg.textContent = "JSON settings import aur save ho gayi hain!";
      } catch (e) {
        saveMsg.className = "admin-msg err";
        saveMsg.textContent = "Invalid JSON format — sahi JSON paste karein.";
      }
    });

    document.getElementById("saveAdminBtn").addEventListener("click", function() {
      var saveMsg = document.getElementById("adminSaveMsg");
      var shopNameVal = document.getElementById("cfgShopName").value.trim();
      var upiVal = document.getElementById("cfgUpiId").value.trim();
      var waVal = document.getElementById("cfgWhatsapp").value.replace(/\D/g, "");
      var latVal = parseFloat(document.getElementById("cfgLat").value);
      var lngVal = parseFloat(document.getElementById("cfgLng").value);
      var openHr = parseInt(document.getElementById("cfgOpenHour").value, 10);
      var closeHr = parseInt(document.getElementById("cfgCloseHour").value, 10);
      var etaMins = parseInt(document.getElementById("cfgEtaMins").value, 10);
      var passCnt = parseInt(document.getElementById("cfgPassportCount").value, 10);
      var newPinVal = document.getElementById("cfgNewPin").value.trim();

      if (!shopNameVal || !upiVal || waVal.length < 10) {
        saveMsg.className = "admin-msg err";
        saveMsg.textContent = "Shop Name, valid UPI ID, aur 10+ digit WhatsApp number zaroori hai.";
        return;
      }

      if (newPinVal) {
        if (newPinVal.length < 4) {
          saveMsg.className = "admin-msg err";
          saveMsg.textContent = "Naya Admin PIN kam se kam 4 characters ka hona chahiye.";
          return;
        }
        SHOP_CONFIG.adminPin = newPinVal;
      }

      SHOP_CONFIG.shopName = shopNameVal;
      SHOP_CONFIG.upiId = upiVal;
      SHOP_CONFIG.whatsappNumber = waVal;
      if (isFinite(latVal)) SHOP_CONFIG.lat = latVal;
      if (isFinite(lngVal)) SHOP_CONFIG.lng = lngVal;
      SHOP_CONFIG.openHour = isNaN(openHr) ? 9 : Math.max(0, Math.min(23, openHr));
      SHOP_CONFIG.closeHour = isNaN(closeHr) ? 21 : Math.max(0, Math.min(23, closeHr));
      SHOP_CONFIG.etaMinutes = isNaN(etaMins) || etaMins < 1 ? 15 : Math.min(240, etaMins);
      SHOP_CONFIG.passportSetCount = isNaN(passCnt) || passCnt < 1 ? 8 : passCnt;
      SHOP_CONFIG.doubleSideOffPercent = Math.max(0, Math.min(90, parseFloat(document.getElementById("cfgDoubleDisc").value) || 0));

      SHOP_CONFIG.rates.bwA4 = Math.max(0, parseFloat(document.getElementById("rateBwA4").value) || 0);
      SHOP_CONFIG.rates.colA4 = Math.max(0, parseFloat(document.getElementById("rateColA4").value) || 0);
      SHOP_CONFIG.rates.bwA3 = Math.max(0, parseFloat(document.getElementById("rateBwA3").value) || 0);
      SHOP_CONFIG.rates.colA3 = Math.max(0, parseFloat(document.getElementById("rateColA3").value) || 0);
      SHOP_CONFIG.rates.photo4x6 = Math.max(0, parseFloat(document.getElementById("ratePhoto4x6").value) || 0);
      SHOP_CONFIG.rates.photoA4 = Math.max(0, parseFloat(document.getElementById("ratePhotoA4").value) || 0);
      SHOP_CONFIG.rates.lamA4 = Math.max(0, parseFloat(document.getElementById("rateLamA4").value) || 0);
      SHOP_CONFIG.rates.lamA3 = Math.max(0, parseFloat(document.getElementById("rateLamA3").value) || 0);
      SHOP_CONFIG.rates.bindSpiral = Math.max(0, parseFloat(document.getElementById("rateBindSpiral").value) || 0);
      SHOP_CONFIG.rates.bindSoft = Math.max(0, parseFloat(document.getElementById("rateBindSoft").value) || 0);

      SHOP_CONFIG.slabs = [
        {
          minPages: Math.max(1, parseInt(document.getElementById("cfgSlab1Pages").value, 10) || 20),
          offPercent: Math.max(0, Math.min(90, parseFloat(document.getElementById("cfgSlab1Off").value) || 0))
        },
        {
          minPages: Math.max(1, parseInt(document.getElementById("cfgSlab2Pages").value, 10) || 50),
          offPercent: Math.max(0, Math.min(90, parseFloat(document.getElementById("cfgSlab2Off").value) || 0))
        }
      ];

      saveActiveConfig(SHOP_CONFIG);
      applyConfigToUI();
      document.getElementById("cfgNewPin").value = "";
      saveMsg.className = "admin-msg ok";
      saveMsg.textContent = "Settings save aur apply ho gayi hain!";
    });

    document.getElementById("resetDefaultsBtn").addEventListener("click", function() {
      try { localStorage.removeItem(STORAGE_KEY_CONFIG); } catch (e) {}
      SHOP_CONFIG = cloneDefaults();
      applyConfigToUI();
      fillAdminInputsFromConfig();
      var saveMsg = document.getElementById("adminSaveMsg");
      saveMsg.className = "admin-msg ok";
      saveMsg.textContent = "Code defaults wapas set ho gaye hain.";
    });

    presetPassportBtn.addEventListener("click", function() {
      pageModeSelect.value = "all";
      rangeBoxEl.className = "range-box";
      rangeStatusEl.textContent = "";
      selectOptionByValue(serviceSelect, "Photo Paper (4x6 Glossy)");
      pageInput.value = SHOP_CONFIG.passportSetCount;
      copyInput.value = 1;
      selectOptionByValue(printSide, "Single Sided");
      selectOptionByValue(laminationType, "No Lamination");
      selectOptionByValue(bindingType, "No Binding");
      updateBill();
    });

    presetIdBtn.addEventListener("click", function() {
      pageModeSelect.value = "all";
      rangeBoxEl.className = "range-box";
      rangeStatusEl.textContent = "";
      selectOptionByValue(serviceSelect, "A4 Colour");
      pageInput.value = 1;
      copyInput.value = 1;
      selectOptionByValue(printSide, "Single Sided");
      selectOptionByValue(laminationType, "A4 / Photo Lamination");
      selectOptionByValue(bindingType, "No Binding");
      updateBill();
    });

    function generateOrderToken() {
      var now = new Date();
      var dayPart = String(now.getDate()).padStart(2, "0") + String(now.getHours()).padStart(2, "0");
      var randPart = Math.floor(100 + Math.random() * 900);
      return "#ORD-" + dayPart + randPart;
    }

    function getBulkDiscountRate(pages) {
      var sorted = SHOP_CONFIG.slabs.slice().sort(function(a, b) { return b.minPages - a.minPages; });
      for (var i = 0; i < sorted.length; i++) {
        if (pages >= sorted[i].minPages) {
          return sorted[i].offPercent / 100;
        }
      }
      return 0;
    }

    function parsePageRange(rangeText, maxPages) {
      var cleaned = (rangeText || "").replace(/\s+/g, "");
      if (!cleaned) {
        return { valid: false, count: 0, message: "Page range likhein (jaise 1-5)." };
      }

      var parts = cleaned.split(",");
      var pageSet = {};
      var totalSelected = 0;

      for (var i = 0; i < parts.length; i++) {
        var token = parts[i];
        if (!token) {
          return { valid: false, count: 0, message: "Range format sahi nahi hai (jaise 1-5 ya 1-3, 7)." };
        }

        if (token.indexOf("-") !== -1) {
          var bounds = token.split("-");
          if (bounds.length !== 2 || !/^\d+$/.test(bounds[0]) || !/^\d+$/.test(bounds[1])) {
            return { valid: false, count: 0, message: "Invalid range: " + token };
          }
          var start = parseInt(bounds[0], 10);
          var end = parseInt(bounds[1], 10);
          if (start < 1 || end < 1 || start > end) {
            return { valid: false, count: 0, message: "Start page end page se chhota ya barabar hona chahiye (" + token + ")." };
          }
          if (maxPages && end > maxPages) {
            return { valid: false, count: 0, message: "Total " + maxPages + " pages hain (" + token + " range zyada hai)." };
          }
          for (var p = start; p <= end; p++) {
            if (!pageSet[p]) {
              pageSet[p] = true;
              totalSelected++;
            }
          }
        } else {
          if (!/^\d+$/.test(token)) {
            return { valid: false, count: 0, message: "Invalid page number: " + token };
          }
          var single = parseInt(token, 10);
          if (single < 1) {
            return { valid: false, count: 0, message: "Page number 1 ya usse zyada hona chahiye." };
          }
          if (maxPages && single > maxPages) {
            return { valid: false, count: 0, message: "Total " + maxPages + " pages hain (page " + single + " maujood nahi)." };
          }
          if (!pageSet[single]) {
            pageSet[single] = true;
            totalSelected++;
          }
        }
      }

      return {
        valid: true,
        count: totalSelected,
        message: "Selected range (" + cleaned + ") se total " + totalSelected + " page(s) calculate hue."
      };
    }

    function applyRangeCalculation() {
      if (pageModeSelect.value !== "range") {
        rangeStatusEl.textContent = "";
        rangeStatusEl.className = "range-status";
        return;
      }

      var result = parsePageRange(pageRangeInput.value, detectedPdfTotalPages);
      if (result.valid) {
        rangeStatusEl.className = "range-status";
        rangeStatusEl.textContent = result.message;
        pageInput.value = result.count;
      } else {
        rangeStatusEl.className = "range-status err";
        rangeStatusEl.textContent = result.message;
      }
      updateBill();
    }

    function updateBill() {
      var pages = Math.max(1, parseInt(pageInput.value || "1", 10));
      var copies = Math.max(1, parseInt(copyInput.value || "1", 10));
      var rate = parseFloat(serviceSelect.options[serviceSelect.selectedIndex].getAttribute("data-rate"));

      var isPhoto = serviceSelect.value.indexOf("Photo Paper") === 0;
      var sideFactor = isPhoto ? 1 : parseFloat(sideSelect.options[sideSelect.selectedIndex].getAttribute("data-factor"));

      var lamRate = parseFloat(lamSelect.options[lamSelect.selectedIndex].getAttribute("data-lam"));
      var bindRate = parseFloat(bindSelect.options[bindSelect.selectedIndex].getAttribute("data-bind"));

      var rawPrintCost = Math.ceil(pages * copies * rate * sideFactor);
      var discRate = getBulkDiscountRate(pages);
      var discAmount = Math.floor(rawPrintCost * discRate);
      var netPrintCost = rawPrintCost - discAmount;

      var lamCost = Math.ceil(pages * copies * lamRate);
      var bindCost = Math.ceil(copies * bindRate);
      var total = netPrintCost + lamCost + bindCost;

      printCostDisplay.textContent = rawPrintCost;
      discPercentDisplay.textContent = Math.round(discRate * 100) + "%";
      discAmountDisplay.textContent = discAmount;
      lamCostDisplay.textContent = lamCost;
      bindCostDisplay.textContent = bindCost;
      totalDisplay.textContent = total;

      return {
        total: total,
        rawPrintCost: rawPrintCost,
        discPercent: Math.round(discRate * 100),
        discAmount: discAmount,
        lamCost: lamCost,
        bindCost: bindCost
      };
    }

    async function handleFilesSelection(filesList) {
      detectedPdfTotalPages = null;
      fileStatusEl.className = "file-status";

      if (!filesList || filesList.length === 0) {
        selectedFileNamesText = "Not selected";
        fileStatusEl.textContent = "";
        return;
      }

      var names = [];
      var pdfFiles = [];
      for (var i = 0; i < filesList.length; i++) {
        names.push(filesList[i].name);
        if (filesList[i].type === "application/pdf" || /\.pdf$/i.test(filesList[i].name)) {
          pdfFiles.push(filesList[i]);
        }
      }
      selectedFileNamesText = filesList.length + " file(s): " + names.join(", ");

      if (pdfFiles.length === 0) {
        if (filesList.length > 1) {
          pageInput.value = filesList.length;
          updateBill();
          fileStatusEl.className = "file-status ok";
          fileStatusEl.textContent = filesList.length + " image(s) select hui hain — count " + filesList.length + " set kiya gaya.";
        } else {
          fileStatusEl.textContent = "1 image file select hui hai — pages/photos count check kar lein.";
        }
        return;
      }

      if (!window.PDFLib || !window.PDFLib.PDFDocument) {
        fileStatusEl.className = "file-status warn";
        fileStatusEl.textContent = "PDF reader load nahi ho saka — pages manually enter karein.";
        return;
      }

      fileStatusEl.textContent = "PDF pages count ho rahe hain...";
      var totalPdfPages = 0;
      var hadError = false;

      for (var j = 0; j < pdfFiles.length; j++) {
        try {
          var buffer = await pdfFiles[j].arrayBuffer();
          var pdfDoc = await window.PDFLib.PDFDocument.load(buffer);
          totalPdfPages += pdfDoc.getPageCount();
        } catch (err) {
          hadError = true;
        }
      }

      if (totalPdfPages > 0) {
        detectedPdfTotalPages = totalPdfPages;
        fileStatusEl.className = hadError ? "file-status warn" : "file-status ok";
        fileStatusEl.textContent = "Total " + totalPdfPages + " PDF page(s) detect hue hain" +
          (hadError ? " (kuch files encrypted/locked ho sakti hain)." : ".");
        if (pageModeSelect.value === "range") {
          applyRangeCalculation();
        } else {
          pageInput.value = totalPdfPages;
          updateBill();
        }
      } else {
        fileStatusEl.className = "file-status warn";
        fileStatusEl.textContent = "Page count nahi mila — pages manually bharein.";
      }
    }

    function buildOrderSummary(tokenText) {
      var custName = document.getElementById("custName").value.trim() || "Customer";
      var service = serviceSelect.value;
      var pageSelectionSummary = (pageModeSelect.value === "range")
        ? ("Range (" + (pageRangeInput.value.trim() || "Custom") + ")")
        : "All Pages";
      var pages = pageInput.value || "1";
      var copies = copyInput.value || "1";
      var side = sideSelect.value;
      var lam = lamSelect.value;
      var bind = bindSelect.value;
      var noteVal = printNoteInput.value.trim();
      var bill = updateBill();

      var text = "Token: " + tokenText + " (Est. ~" + SHOP_CONFIG.etaMinutes + " mins)\n" +
                 "Name: " + custName + "\n" +
                 "Files: " + selectedFileNamesText + "\n" +
                 "Service: " + service + "\n" +
                 "Page Selection: " + pageSelectionSummary + "\n" +
                 "Total Pages: " + pages + " | Copies: " + copies + "\n" +
                 "Sides: " + side + "\n" +
                 "Lamination: " + lam + "\n" +
                 "Binding: " + bind;
      if (noteVal) {
        text += "\nNote: " + noteVal;
      }
      text += "\nPrint: Rs. " + bill.rawPrintCost + " (Disc -" + bill.discPercent + "%: -Rs. " + bill.discAmount + ")\n" +
              "Lam: Rs. " + bill.lamCost + " | Bind: Rs. " + bill.bindCost + "\n" +
              "Total: Rs. " + bill.total;
      return text;
    }

    function refreshSlipView() {
      if (paidConfirmCheck.checked) {
        var nowStr = new Date().toLocaleString("en-IN", { hour12: true });
        var plainSummary = buildOrderSummary(currentToken || "#ORD-0000");
        slipDetailsEl.textContent = plainSummary + "\nTime: " + nowStr;
        slipCard.className = "slip-card visible";
      } else {
        slipCard.className = "slip-card";
      }
    }

    function copyToClipboard(text, onDone) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onDone).catch(function() {
          fallbackCopy(text, onDone);
        });
      } else {
        fallbackCopy(text, onDone);
      }
    }

    function fallbackCopy(text, onDone) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
      onDone();
    }

    pageModeSelect.addEventListener("change", function() {
      if (pageModeSelect.value === "range") {
        rangeBoxEl.className = "range-box active";
        if (!pageRangeInput.value && detectedPdfTotalPages) {
          pageRangeInput.value = "1-" + Math.min(5, detectedPdfTotalPages);
        }
        applyRangeCalculation();
      } else {
        rangeBoxEl.className = "range-box";
        rangeStatusEl.textContent = "";
        if (detectedPdfTotalPages) {
          pageInput.value = detectedPdfTotalPages;
        }
        updateBill();
      }
    });

    pageRangeInput.addEventListener("input", applyRangeCalculation);
    pageRangeInput.addEventListener("change", applyRangeCalculation);

    docFileInput.addEventListener("change", function() {
      handleFilesSelection(docFileInput.files);
    });

    [serviceSelect, pageInput, copyInput, sideSelect, lamSelect, bindSelect].forEach(function(el) {
      el.addEventListener("input", updateBill);
      el.addEventListener("change", updateBill);
    });

    document.getElementById("payNowBtn").addEventListener("click", function() {
      var custName = document.getElementById("custName").value.trim() || "Customer";
      var service = serviceSelect.value;
      var pages = pageInput.value || "1";
      var copies = copyInput.value || "1";
      var bill = updateBill();

      currentToken = generateOrderToken();
      document.getElementById("tokenBadge").textContent = "Token: " + currentToken;
      document.getElementById("etaBadge").textContent = "Est. Ready: ~" + SHOP_CONFIG.etaMinutes + " mins";

      var txnNote = currentToken + " | " + custName + " (" + pages + "p x " + copies + "c)";
      var upiDeepLink = "upi://pay?pa=" + encodeURIComponent(SHOP_CONFIG.upiId) +
                        "&pn=" + encodeURIComponent(SHOP_CONFIG.shopName) +
                        "&am=" + encodeURIComponent(bill.total) +
                        "&cu=INR" +
                        "&tn=" + encodeURIComponent(txnNote);

      var qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" + encodeURIComponent(upiDeepLink);

      document.getElementById("qrAmount").textContent = bill.total;
      document.getElementById("showUpiId").textContent = SHOP_CONFIG.upiId;
      document.getElementById("upiQrImg").src = qrApiUrl;
      document.getElementById("upiAppBtn").setAttribute("href", upiDeepLink);

      latestOrderText = buildOrderSummary(currentToken);
      var waMsg = "*New Print Order*\n" + latestOrderText + "\n(Please attach your file(s) below)";
      var waUrl = "https://wa.me/" + SHOP_CONFIG.whatsappNumber + "?text=" + encodeURIComponent(waMsg);
      document.getElementById("whatsappBtn").setAttribute("href", waUrl);

      recordOrderToHistory(currentToken, custName, service, pages, copies, bill.total);
      if (recentOrdersBox.className.indexOf("open") !== -1) {
        renderRecentOrders();
      }

      paidConfirmCheck.checked = false;
      slipCard.className = "slip-card";

      document.getElementById("qrSection").style.display = "block";
    });

    copyUpiBtn.addEventListener("click", function() {
      copyToClipboard(SHOP_CONFIG.upiId, function() {
        var prev = copyUpiBtn.textContent;
        copyUpiBtn.textContent = "Copied!";
        setTimeout(function() {
          copyUpiBtn.textContent = prev || "Copy UPI ID";
        }, 1600);
      });
    });

    copySummaryBtn.addEventListener("click", function() {
      var textToCopy = latestOrderText || buildOrderSummary(currentToken || "#ORD-0000");
      copyToClipboard(textToCopy, function() {
        var prevText = copySummaryBtn.textContent;
        copySummaryBtn.textContent = "Copied!";
        setTimeout(function() {
          copySummaryBtn.textContent = prevText || "Copy Order Summary";
        }, 1800);
      });
    });

    shareOrderBtn.addEventListener("click", function() {
      var textToShare = latestOrderText || buildOrderSummary(currentToken || "#ORD-0000");
      if (navigator.share) {
        navigator.share({
          title: SHOP_CONFIG.shopName + " Order",
          text: textToShare
        }).catch(function() {});
      } else {
        copyToClipboard(textToShare, function() {
          var prev = shareOrderBtn.textContent;
          shareOrderBtn.textContent = "Copied to Share!";
          setTimeout(function() {
            shareOrderBtn.textContent = prev || "Share Order Details";
          }, 1800);
        });
      }
    });

    paidConfirmCheck.addEventListener("change", refreshSlipView);

    printSlipBtn.addEventListener("click", function() {
      window.print();
    });

    newOrderBtn.addEventListener("click", function() {
      document.getElementById("custName").value = "";
      docFileInput.value = "";
      fileStatusEl.textContent = "";
      fileStatusEl.className = "file-status";
      selectedFileNamesText = "Not selected";
      detectedPdfTotalPages = null;

      serviceSelect.selectedIndex = 0;
      pageModeSelect.value = "all";
      rangeBoxEl.className = "range-box";
      pageRangeInput.value = "";
      rangeStatusEl.textContent = "";
      pageInput.value = 1;
      copyInput.value = 1;
      printSide.selectedIndex = 0;
      laminationType.selectedIndex = 0;
      bindingType.selectedIndex = 0;
      printNoteInput.value = "";

      currentToken = "";
      latestOrderText = "";
      paidConfirmCheck.checked = false;
      slipCard.className = "slip-card";
      document.getElementById("qrSection").style.display = "none";

      updateBill();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    applyConfigToUI();

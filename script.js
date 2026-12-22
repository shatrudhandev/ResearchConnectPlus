
    (function () {
      'use strict';

      /* ---------------------------------------------------------------------
         1. DOM REFERENCES & STATE
         --------------------------------------------------------------------- */
      const siteHeader = document.getElementById('siteHeader');
      const menuToggle = document.getElementById('menuToggle');
      const menuIconOpen = document.getElementById('menuIconOpen');
      const menuIconClose = document.getElementById('menuIconClose');
      const mobileMenu = document.getElementById('mobileMenu');
      const navLinks = Array.from(document.querySelectorAll('[data-nav-target]'));

      const registrationSection = document.getElementById('registration');
      const ackSection = document.getElementById('acknowledgement');
      const ackCard = document.getElementById('ackCard');
      const ackHeading = document.getElementById('ackHeading');

      const form = document.getElementById('registrationForm');
      const formAlert = document.getElementById('formAlert');
      const formAlertText = document.getElementById('formAlertText');
      const submitBtn = document.getElementById('submitBtn');
      const submitBtnLabel = document.getElementById('submitBtnLabel');
      const resetBtn = document.getElementById('resetBtn');

      const fullNameInput = document.getElementById('fullName');
      const emailInput = document.getElementById('email');
      const phoneInput = document.getElementById('phone');
      const orgInput = document.getElementById('organization');
      const countrySelect = document.getElementById('country');
      const paperTitleWrap = document.getElementById('paperTitleWrap');
      const paperTitleInput = document.getElementById('paperTitle');
      const confirmInput = document.getElementById('confirmAccuracy');

      const presentationRadios = Array.from(document.querySelectorAll('input[name="presentation"]'));
      const categoryRadios = Array.from(document.querySelectorAll('input[name="category"]'));

      // Progress indicator elements (desktop sidebar + mobile inline)
      const progressBar = document.getElementById('progressBar');
      const progressFill = document.getElementById('progressFill');
      const progressPct = document.getElementById('progressPct');
      const progressSub = document.getElementById('progressSub');
      const progressFillMobile = document.getElementById('progressFillMobile');
      const progressPctMobile = document.getElementById('progressPctMobile');
      const progressSubMobile = document.getElementById('progressSubMobile');
      const stepChecklistItems = {
        participant: document.querySelector('[data-step="participant"]'),
        presentation: document.querySelector('[data-step="presentation"]'),
        category: document.querySelector('[data-step="category"]'),
        confirm: document.querySelector('[data-step="confirm"]')
      };

      // Acknowledgement elements
      const ackRegId = document.getElementById('ackRegId');
      const ackDate = document.getElementById('ackDate');
      const ackName = document.getElementById('ackName');
      const ackCategory = document.getElementById('ackCategory');
      const ackEmail = document.getElementById('ackEmail');
      const ackPhone = document.getElementById('ackPhone');
      const ackOrganization = document.getElementById('ackOrganization');
      const ackCountry = document.getElementById('ackCountry');
      const ackPresentation = document.getElementById('ackPresentation');
      const ackPaperRow = document.getElementById('ackPaperRow');
      const ackPaperTitle = document.getElementById('ackPaperTitle');
      const receiptBarcode = document.getElementById('receiptBarcode');
      const barcodeCaption = document.getElementById('barcodeCaption');
      const copyIdBtn = document.getElementById('copyIdBtn');
      const copyIdLabel = document.getElementById('copyIdLabel');
      const printBtn = document.getElementById('printBtn');
      const newRegBtn = document.getElementById('newRegBtn');

      // Runtime state
      let isSubmitting = false;
      let submissionComplete = false;
      const touched = {
        fullName: false,
        email: false,
        phone: false,
        organization: false,
        country: false,
        presentation: false,
        paperTitle: false,
        category: false,
        confirm: false
      };

      /* ---------------------------------------------------------------------
         2. HELPER UTILITIES
         --------------------------------------------------------------------- */
      function getSelectedRadioValue(radios) {
        const checked = radios.find(function (radio) { return radio.checked; });
        return checked ? checked.value : '';
      }

      function isPaperRequired() {
        const pref = getSelectedRadioValue(presentationRadios);
        return pref === 'Oral Presentation' || pref === 'Poster Presentation';
      }

      /**
       * Creates an inline error message with warning icon without using unsafe HTML strings.
       */
      function renderErrorMessage(el, message) {
        el.textContent = '';
        if (!message) {
          return;
        }
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');

        const circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '9');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M12 8v4M12 16h.01');
        svg.appendChild(circle);
        svg.appendChild(path);

        const text = document.createElement('span');
        text.textContent = message;

        el.appendChild(svg);
        el.appendChild(text);
      }

      /**
       * Generates a unique demo Registration ID (e.g., RC2027-8K4M-92A1).
       */
      function generateRegistrationId() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const bytes = new Uint8Array(8);
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
          window.crypto.getRandomValues(bytes);
        } else {
          for (let i = 0; i < bytes.length; i += 1) {
            bytes[i] = Math.floor(Math.random() * 256);
          }
        }
        let partA = '';
        let partB = '';
        for (let i = 0; i < 4; i += 1) {
          partA += chars[bytes[i] % chars.length];
          partB += chars[bytes[i + 4] % chars.length];
        }
        return 'RC2027-' + partA + '-' + partB;
      }

      /**
       * Renders a deterministic receipt barcode SVG derived from the Registration ID.
       */
      function renderBarcode(regId) {
        const svgNS = 'http://www.w3.org/2000/svg';
        while (receiptBarcode.firstChild) {
          receiptBarcode.removeChild(receiptBarcode.firstChild);
        }
        let x = 2;
        const maxX = 188;
        // Start guard bars
        [2, 2].forEach(function (w) {
          const rect = document.createElementNS(svgNS, 'rect');
          rect.setAttribute('x', String(x));
          rect.setAttribute('y', '0');
          rect.setAttribute('width', String(w));
          rect.setAttribute('height', '36');
          receiptBarcode.appendChild(rect);
          x += w + 2;
        });

        for (let i = 0; i < regId.length && x < maxX - 8; i += 1) {
          const code = regId.charCodeAt(i);
          const barW1 = (code % 3) + 1;
          const gap1 = ((code >> 1) % 2) + 1.5;
          const barW2 = ((code >> 2) % 3) + 1;
          const gap2 = ((code >> 3) % 2) + 2;

          const r1 = document.createElementNS(svgNS, 'rect');
          r1.setAttribute('x', String(x));
          r1.setAttribute('y', '0');
          r1.setAttribute('width', String(barW1));
          r1.setAttribute('height', '32');
          receiptBarcode.appendChild(r1);
          x += barW1 + gap1;

          if (x < maxX - 8) {
            const r2 = document.createElementNS(svgNS, 'rect');
            r2.setAttribute('x', String(x));
            r2.setAttribute('y', '0');
            r2.setAttribute('width', String(barW2));
            r2.setAttribute('height', '32');
            receiptBarcode.appendChild(r2);
            x += barW2 + gap2;
          }
        }

        // End guard bars
        [2, 2].forEach(function (w) {
          const rect = document.createElementNS(svgNS, 'rect');
          rect.setAttribute('x', String(Math.min(x, maxX - w)));
          rect.setAttribute('y', '0');
          rect.setAttribute('width', String(w));
          rect.setAttribute('height', '36');
          receiptBarcode.appendChild(rect);
          x += w + 2;
        });
      }

      /* ---------------------------------------------------------------------
         3. NAVIGATION & SCROLL BEHAVIORS
         --------------------------------------------------------------------- */
      function setMobileMenuOpen(open) {
        mobileMenu.classList.toggle('is-open', open);
        mobileMenu.setAttribute('aria-hidden', String(!open));
        menuToggle.setAttribute('aria-expanded', String(open));
        menuIconOpen.hidden = open;
        menuIconClose.hidden = !open;
      }

      menuToggle.addEventListener('click', function () {
        const isOpen = mobileMenu.classList.contains('is-open');
        setMobileMenuOpen(!isOpen);
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
          setMobileMenuOpen(false);
          menuToggle.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 768 && mobileMenu.classList.contains('is-open')) {
          setMobileMenuOpen(false);
        }
      });

      // Ensure "Register Now" / "Registration" links work smoothly even if user is viewing Acknowledgement
      function scrollToSectionId(id) {
        setMobileMenuOpen(false);
        if (id === 'registration' && submissionComplete) {
          ackSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }

      document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (event) {
          const href = anchor.getAttribute('href');
          if (!href || href === '#' || href === '#main-content') {
            return;
          }
          const targetId = href.slice(1);
          if (targetId === 'home' || targetId === 'details' || targetId === 'registration') {
            event.preventDefault();
            scrollToSectionId(targetId);
            setActiveNav(targetId);
          }
        });
      });

      function setActiveNav(activeId) {
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('data-nav-target') === activeId);
        });
      }

      function updateHeaderAndSpy() {
        siteHeader.classList.toggle('is-scrolled', window.scrollY > 18);

        const scrollPos = window.scrollY + 140;
        const detailsEl = document.getElementById('details');
        const regEl = submissionComplete ? ackSection : registrationSection;

        if (regEl && scrollPos >= regEl.offsetTop) {
          setActiveNav('registration');
        } else if (detailsEl && scrollPos >= detailsEl.offsetTop) {
          setActiveNav('details');
        } else {
          setActiveNav('home');
        }
      }

      window.addEventListener('scroll', updateHeaderAndSpy, { passive: true });
      updateHeaderAndSpy();

      /* ---------------------------------------------------------------------
         4. FIELD VALIDATORS (Pure functions returning error string or '')
         --------------------------------------------------------------------- */
      const validators = {
        fullName: function () {
          const raw = fullNameInput.value;
          const val = raw.trim();
          if (!val) {
            return 'Full name is required and cannot be blank or spaces only.';
          }
          if (val.length < 2) {
            return 'Please enter at least 2 characters for your full name.';
          }
          if (val.length > 100) {
            return 'Full name must be 100 characters or fewer.';
          }
          return '';
        },

        email: function () {
          const val = emailInput.value.trim();
          if (!val) {
            return 'Email address is required.';
          }
          // Strict practical email validation (no spaces, valid domain + TLD)
          const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
          if (!emailPattern.test(val)) {
            return 'Please enter a valid email address (e.g., name@university.edu).';
          }
          return '';
        },

        phone: function () {
          const val = phoneInput.value.trim();
          if (!val) {
            return 'Phone number is required.';
          }
          // Allow optional leading +, digits, spaces, hyphens, parentheses
          const allowedChars = /^\+?[0-9\s\-().]+$/;
          if (!allowedChars.test(val)) {
            return 'Use digits only with optional +, spaces, hyphens, or parentheses (e.g., +65 9123 4567).';
          }
          const digitsOnly = val.replace(/\D/g, '');
          if (digitsOnly.length < 7 || digitsOnly.length > 15) {
            return 'Phone number must contain between 7 and 15 digits (e.g., +1 (555) 234-5678).';
          }
          return '';
        },

        organization: function () {
          const val = orgInput.value.trim();
          if (!val) {
            return 'College, university, or organization is required.';
          }
          if (val.length < 2) {
            return 'Please enter at least 2 characters for your organization.';
          }
          return '';
        },

        country: function () {
          if (!countrySelect.value.trim()) {
            return 'Please select your country from the list.';
          }
          return '';
        },

        presentation: function () {
          if (!getSelectedRadioValue(presentationRadios)) {
            return 'Please select a presentation preference.';
          }
          return '';
        },

        paperTitle: function () {
          if (!isPaperRequired()) {
            return '';
          }
          const val = paperTitleInput.value.trim();
          if (!val) {
            return 'Paper title is mandatory for Oral and Poster presentations.';
          }
          if (val.length < 5) {
            return 'Please enter a complete paper title (at least 5 characters).';
          }
          return '';
        },

        category: function () {
          if (!getSelectedRadioValue(categoryRadios)) {
            return 'Please select your registration category.';
          }
          return '';
        },

        confirm: function () {
          if (!confirmInput.checked) {
            return 'You must confirm that your details are accurate before registering.';
          }
          return '';
        }
      };

      // Map each logical field key to its wrapper, error element, and focusable input
      const fieldMeta = {
        fullName: {
          wrapper: document.getElementById('fieldFullName'),
          errorEl: document.getElementById('fullNameError'),
          inputEl: fullNameInput
        },
        email: {
          wrapper: document.getElementById('fieldEmail'),
          errorEl: document.getElementById('emailError'),
          inputEl: emailInput
        },
        phone: {
          wrapper: document.getElementById('fieldPhone'),
          errorEl: document.getElementById('phoneError'),
          inputEl: phoneInput
        },
        organization: {
          wrapper: document.getElementById('fieldOrganization'),
          errorEl: document.getElementById('organizationError'),
          inputEl: orgInput
        },
        country: {
          wrapper: document.getElementById('fieldCountry'),
          errorEl: document.getElementById('countryError'),
          inputEl: countrySelect
        },
        presentation: {
          wrapper: document.getElementById('groupPresentation'),
          errorEl: document.getElementById('presentationError'),
          inputEl: presentationRadios[0]
        },
        paperTitle: {
          wrapper: document.getElementById('fieldPaperTitle'),
          errorEl: document.getElementById('paperTitleError'),
          inputEl: paperTitleInput
        },
        category: {
          wrapper: document.getElementById('groupCategory'),
          errorEl: document.getElementById('categoryError'),
          inputEl: categoryRadios[0]
        },
        confirm: {
          wrapper: document.getElementById('fieldConfirm'),
          errorEl: document.getElementById('confirmError'),
          inputEl: confirmInput
        }
      };

      /* ---------------------------------------------------------------------
         5. VALIDATION UI & PROGRESS INDICATOR
         --------------------------------------------------------------------- */
      function applyFieldState(key, forceDisplay) {
        const meta = fieldMeta[key];
        const errorMsg = validators[key]();
        const shouldShow = forceDisplay || touched[key];

        // If Paper Title is not required, clear all validation states cleanly
        if (key === 'paperTitle' && !isPaperRequired()) {
          meta.wrapper.classList.remove('is-valid', 'is-invalid');
          paperTitleInput.removeAttribute('aria-invalid');
          renderErrorMessage(meta.errorEl, '');
          return '';
        }

        if (!shouldShow) {
          meta.wrapper.classList.remove('is-valid', 'is-invalid');
          if (meta.inputEl) {
            meta.inputEl.removeAttribute('aria-invalid');
          }
          renderErrorMessage(meta.errorEl, '');
          return errorMsg;
        }

        if (errorMsg) {
          meta.wrapper.classList.remove('is-valid');
          meta.wrapper.classList.add('is-invalid');
          if (meta.inputEl) {
            meta.inputEl.setAttribute('aria-invalid', 'true');
          }
          renderErrorMessage(meta.errorEl, errorMsg);
        } else {
          meta.wrapper.classList.remove('is-invalid');
          meta.wrapper.classList.add('is-valid');
          if (meta.inputEl) {
            meta.inputEl.setAttribute('aria-invalid', 'false');
          }
          renderErrorMessage(meta.errorEl, '');
        }

        return errorMsg;
      }

      function updateProgress() {
        const requiredKeys = ['fullName', 'email', 'phone', 'organization', 'country', 'presentation', 'category', 'confirm'];
        if (isPaperRequired()) {
          requiredKeys.splice(6, 0, 'paperTitle');
        }

        let validCount = 0;
        requiredKeys.forEach(function (key) {
          if (validators[key]() === '') {
            validCount += 1;
          }
        });

        const total = requiredKeys.length;
        const pct = Math.round((validCount / total) * 100);
        const summary = validCount + ' of ' + total + ' required fields completed';

        progressFill.style.width = pct + '%';
        progressPct.textContent = pct + '%';
        progressSub.textContent = summary;
        progressBar.setAttribute('aria-valuenow', String(pct));

        progressFillMobile.style.width = pct + '%';
        progressPctMobile.textContent = pct + '%';
        progressSubMobile.textContent = summary;

        // Update mini checklist groups
        const participantDone =
          !validators.fullName() &&
          !validators.email() &&
          !validators.phone() &&
          !validators.organization() &&
          !validators.country();
        const presentationDone = !validators.presentation() && !validators.paperTitle();
        const categoryDone = !validators.category();
        const confirmDone = !validators.confirm();

        stepChecklistItems.participant.classList.toggle('is-done', participantDone);
        stepChecklistItems.presentation.classList.toggle('is-done', presentationDone);
        stepChecklistItems.category.classList.toggle('is-done', categoryDone);
        stepChecklistItems.confirm.classList.toggle('is-done', confirmDone);
      }

      function syncPaperTitleVisibility() {
        const showPaper = isPaperRequired();
        paperTitleWrap.classList.toggle('is-open', showPaper);
        paperTitleWrap.setAttribute('aria-hidden', String(!showPaper));

        if (showPaper) {
          paperTitleInput.disabled = false;
          paperTitleInput.required = true;
          paperTitleInput.setAttribute('aria-required', 'true');
          if (touched.paperTitle) {
            applyFieldState('paperTitle', false);
          }
        } else {
          paperTitleInput.disabled = true;
          paperTitleInput.required = false;
          paperTitleInput.removeAttribute('aria-required');
          paperTitleInput.removeAttribute('aria-invalid');
          touched.paperTitle = false;
          fieldMeta.paperTitle.wrapper.classList.remove('is-valid', 'is-invalid');
          renderErrorMessage(fieldMeta.paperTitle.errorEl, '');
        }
        updateProgress();
      }

      function clearAlertBanner() {
        formAlert.hidden = true;
      }

      /* ---------------------------------------------------------------------
         6. EVENT WIRING FOR LIVE VALIDATION
         --------------------------------------------------------------------- */
      function bindTextField(key, inputEl) {
        inputEl.addEventListener('blur', function () {
          touched[key] = true;
          applyFieldState(key, false);
          updateProgress();
        });

        inputEl.addEventListener('input', function () {
          if (touched[key]) {
            applyFieldState(key, false);
          }
          clearAlertBanner();
          updateProgress();
        });
      }

      bindTextField('fullName', fullNameInput);
      bindTextField('email', emailInput);
      bindTextField('phone', phoneInput);
      bindTextField('organization', orgInput);
      bindTextField('paperTitle', paperTitleInput);

      countrySelect.addEventListener('change', function () {
        touched.country = true;
        applyFieldState('country', false);
        clearAlertBanner();
        updateProgress();
      });

      countrySelect.addEventListener('blur', function () {
        touched.country = true;
        applyFieldState('country', false);
        updateProgress();
      });

      presentationRadios.forEach(function (radio) {
        radio.addEventListener('change', function () {
          touched.presentation = true;
          applyFieldState('presentation', false);
          syncPaperTitleVisibility();
          clearAlertBanner();
        });
      });

      categoryRadios.forEach(function (radio) {
        radio.addEventListener('change', function () {
          touched.category = true;
          applyFieldState('category', false);
          clearAlertBanner();
          updateProgress();
        });
      });

      confirmInput.addEventListener('change', function () {
        touched.confirm = true;
        applyFieldState('confirm', false);
        clearAlertBanner();
        updateProgress();
      });

      /* ---------------------------------------------------------------------
         7. RESET FORM HANDLER
         --------------------------------------------------------------------- */
      function resetFormCompletely() {
        form.reset();
        Object.keys(touched).forEach(function (key) {
          touched[key] = false;
        });

        Object.keys(fieldMeta).forEach(function (key) {
          const meta = fieldMeta[key];
          meta.wrapper.classList.remove('is-valid', 'is-invalid', 'shake');
          if (meta.inputEl) {
            meta.inputEl.removeAttribute('aria-invalid');
          }
          renderErrorMessage(meta.errorEl, '');
        });

        clearAlertBanner();
        syncPaperTitleVisibility();
        updateProgress();
      }

      resetBtn.addEventListener('click', function () {
        if (isSubmitting) {
          return;
        }
        resetFormCompletely();
        const regTitle = document.getElementById('registrationTitle');
        if (regTitle) {
          regTitle.focus({ preventScroll: true });
        }
      });

      /* ---------------------------------------------------------------------
         8. SUBMIT HANDLER & ACKNOWLEDGEMENT DISPLAY
         --------------------------------------------------------------------- */
      function triggerShake(el) {
        el.classList.remove('shake');
        // Force reflow so repeat shake animation triggers reliably
        void el.offsetWidth;
        el.classList.add('shake');
      }

      function populateAndShowAcknowledgement(data) {
        const regId = generateRegistrationId();
        saveParticipant({ id: regId, name: data.fullName, category: data.category,
          preference: data.presentation, date: new Date().toLocaleDateString(),
          email: data.email, phone: data.phone, organization: data.organization,
          country: data.country, paperTitle: data.paperTitle,
          abstract: data.paperTitle ? document.getElementById('abstractInput').value.trim() : '' });
        if (data.paperTitle) storePaper(regId, document.getElementById('paperFile').files[0]);
        const now = new Date();
        const formattedDate = now.toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }) + ' • ' + now.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit'
        });

        // Strictly use textContent for all user-entered values (prevents XSS)
        ackRegId.textContent = regId;
        ackDate.textContent = formattedDate;
        ackName.textContent = data.fullName;
        ackCategory.textContent = data.category;
        ackEmail.textContent = data.email;
        ackPhone.textContent = data.phone;
        ackOrganization.textContent = data.organization;
        ackCountry.textContent = data.country;
        ackPresentation.textContent = data.presentation;
        barcodeCaption.textContent = regId;

        if (data.paperTitle) {
          ackPaperTitle.textContent = data.paperTitle;
          ackPaperRow.hidden = false;
        } else {
          ackPaperTitle.textContent = '';
          ackPaperRow.hidden = true;
        }

        renderBarcode(regId);

        // Reset copy button label
        copyIdBtn.classList.remove('is-copied');
        copyIdLabel.textContent = 'Copy ID';

        // Switch views inside the same single HTML page
        submissionComplete = true;
        registrationSection.hidden = true;
        ackSection.hidden = false;

        // Re-trigger checkmark SVG stroke animation
        ackCard.classList.remove('animate-check');
        void ackCard.offsetWidth;
        ackCard.classList.add('animate-check');

        // Scroll and focus heading for screen readers and keyboard users
        ackSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(function () {
          ackHeading.focus({ preventScroll: true });
        }, 380);
      }

      form.addEventListener('submit', function (event) {
        event.preventDefault();

        // Guard against duplicate submission while processing
        if (isSubmitting) {
          return;
        }

        const keysToValidate = [
          'fullName',
          'email',
          'phone',
          'organization',
          'country',
          'presentation',
          'paperTitle',
          'category',
          'confirm'
        ];

        const invalidKeys = [];
        keysToValidate.forEach(function (key) {
          if (key === 'paperTitle' && !isPaperRequired()) {
            return;
          }
          touched[key] = true;
          const err = applyFieldState(key, true);
          if (err) {
            invalidKeys.push(key);
            triggerShake(fieldMeta[key].wrapper);
          }
        });

        updateProgress();

        if (invalidKeys.length > 0) {
          formAlertText.textContent =
            'Please fix ' +
            invalidKeys.length +
            (invalidKeys.length === 1 ? ' required field' : ' required fields') +
            ' highlighted below before submitting.';
          formAlert.hidden = false;

          const firstInvalid = fieldMeta[invalidKeys[0]];
          firstInvalid.wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(function () {
            if (firstInvalid.inputEl && typeof firstInvalid.inputEl.focus === 'function') {
              firstInvalid.inputEl.focus({ preventScroll: true });
            }
          }, 260);
          return;
        }

        clearAlertBanner();

        // Snapshot sanitized payload BEFORE disabling button
        const payload = {
          fullName: fullNameInput.value.trim(),
          email: emailInput.value.trim(),
          phone: phoneInput.value.trim(),
          organization: orgInput.value.trim(),
          country: countrySelect.value,
          presentation: getSelectedRadioValue(presentationRadios),
          paperTitle: isPaperRequired() ? paperTitleInput.value.trim() : '',
          category: getSelectedRadioValue(categoryRadios)
        };

        // Prevent duplicate clicks with smooth processing feedback
        isSubmitting = true;
        submitBtn.disabled = true;
        resetBtn.disabled = true;
        submitBtn.classList.add('is-loading');
        submitBtnLabel.textContent = 'Processing...';

        window.setTimeout(function () {
          isSubmitting = false;
          submitBtn.disabled = false;
          resetBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
          submitBtnLabel.textContent = 'Register Now';

          populateAndShowAcknowledgement(payload);
        }, 700);
      });

      /* ---------------------------------------------------------------------
         9. ACKNOWLEDGEMENT ACTION BUTTONS
         --------------------------------------------------------------------- */
      printBtn.addEventListener('click', function () {
        window.print();
      });

      newRegBtn.addEventListener('click', function () {
        submissionComplete = false;
        ackCard.classList.remove('animate-check');
        ackSection.hidden = true;
        registrationSection.hidden = false;
        resetFormCompletely();
        registrationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(function () {
          const regTitle = document.getElementById('registrationTitle');
          if (regTitle) {
            regTitle.focus({ preventScroll: true });
          }
        }, 320);
      });

      copyIdBtn.addEventListener('click', function () {
        const idText = ackRegId.textContent || '';
        if (!idText) {
          return;
        }
        const markCopied = function () {
          copyIdBtn.classList.add('is-copied');
          copyIdLabel.textContent = 'Copied!';
          window.setTimeout(function () {
            copyIdBtn.classList.remove('is-copied');
            copyIdLabel.textContent = 'Copy ID';
          }, 2000);
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(idText).then(markCopied).catch(function () {
            fallbackCopy(idText, markCopied);
          });
        } else {
          fallbackCopy(idText, markCopied);
        }
      });

      function fallbackCopy(text, onSuccess) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          onSuccess();
        } catch (err) {
          // Ignore clipboard errors gracefully
        }
        document.body.removeChild(temp);
      }

      // Initialize dynamic progress state on load
      syncPaperTitleVisibility();
      updateProgress();
    })();
  
/* Local demonstration participant list. No data is sent to a server. */
const participantStorageKey = 'researchConnect2027Participants';
function readParticipants() {
  const value = JSON.parse(localStorage.getItem(participantStorageKey) || '[]');
  return Array.isArray(value) ? value : [];
}

function renderParticipants() {
  const body = document.getElementById('participantRows');
  const status = document.getElementById('listStatus');
  body.replaceChildren();
  try {
    const all = readParticipants();
    const stats = document.getElementById('stats');
    stats.replaceChildren();
    for (const [label, count] of [
      ['Total registered', all.length],
      ['Students', all.filter(p => p.category === 'Student').length],
      ['Faculty', all.filter(p => p.category === 'Faculty').length],
      ['Presenters', all.filter(p => p.preference && p.preference !== 'Attendee Only').length]
    ]) {
      const card = document.createElement('article');
      const title = document.createElement('p'); title.textContent = label;
      const number = document.createElement('strong'); number.textContent = count;
      card.append(title, number); stats.append(card);
    }
    const query = document.getElementById('listSearch').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const preference = document.getElementById('preferenceFilter').value;
    const filtered = all.filter(p => ((p.name || '') + ' ' + p.id).toLowerCase().includes(query)
      && (!category || p.category === category) && (!preference || p.preference === preference));
    status.textContent = 'Showing ' + filtered.length + ' of ' + all.length + ' registrations';
    for (const participant of filtered) {
      const row = document.createElement('tr');
      for (const key of ['id', 'name', 'category', 'preference', 'date']) {
        const cell = document.createElement('td'); cell.textContent = participant[key] || ''; row.append(cell);
      }
      for (const value of [participant.status || 'Confirmed', participant.paperTitle ? (participant.review || 'Submitted') : 'Not applicable']) {
        const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
      }
      const cell = document.createElement('td');
      const button = document.createElement('button'); button.type = 'button';
      button.textContent = 'View'; button.className = 'btn btn-secondary btn-sm';
      button.onclick = () => showHistory(participant);
      cell.append(button); row.append(cell); body.append(row);
    }
  } catch (error) { status.textContent = 'Browser storage unavailable.'; }
}
function saveParticipant(participant) {
  try {
    const participants = readParticipants();
    participants.push(participant);
    localStorage.setItem(participantStorageKey, JSON.stringify(participants));
    renderParticipants();
  } catch (error) {
    document.getElementById('listStatus').textContent = 'Registration receipt generated, but browser storage is unavailable.';
  }
}
document.getElementById('clearList').addEventListener('click', function () {
  if (window.confirm('Clear all participant records and paper PDFs saved in this browser?')) {
    try {
      localStorage.removeItem(participantStorageKey);
      indexedDB.deleteDatabase('researchConnectPapers');
      renderParticipants();
    } catch (error) {
      document.getElementById('listStatus').textContent = 'Browser storage is unavailable.';
    }
  }
});
renderParticipants();
/* Dashboard, local PDF storage and theme controls */
for (const id of ['listSearch','categoryFilter','preferenceFilter'])
  document.getElementById(id).addEventListener('input', renderParticipants);
document.getElementById('exportCsv').onclick = () => {
  try {
    const rows = [['ID','Name','Category','Preference','Date','Registration status','Paper review'], ...readParticipants().map(p =>
      [p.id,p.name,p.category,p.preference,p.date,p.status || 'Confirmed',p.paperTitle ? (p.review || 'Submitted') : 'Not applicable'])];
    const csv = rows.map(row => row.map(v => {
      let text = String(v || '');
      if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff',csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = 'participants.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) { document.getElementById('listStatus').textContent = 'Export unavailable.'; }
};
let selectedPaperId = '';
function showHistory(p) {
  selectedPaperId = p.id;
  const details = document.getElementById('historyDetails'); details.replaceChildren();
  for (const [label,value] of Object.entries({
    ID:p.id, Name:p.name, Category:p.category, Preference:p.preference, Date:p.date,
    Email:p.email, Phone:p.phone, Organization:p.organization, Country:p.country,
    'Paper title':p.paperTitle, Abstract:p.abstract
  })) {
    if (!value) continue;
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label; dd.textContent = value; details.append(dt,dd);
  }
  document.getElementById('downloadPaper').hidden = !p.hasPaper;
  document.getElementById('historyDialog').showModal();
}
document.getElementById('closeHistory').onclick = () => document.getElementById('historyDialog').close();

document.getElementById('printHistory').onclick = () => {
  const area = document.getElementById('historyPrint');
  const title = document.createElement('h1'); title.textContent = 'Research Connect 2027 — Registration Receipt';
  area.replaceChildren(title, document.getElementById('historyDetails').cloneNode(true));
  document.getElementById('historyDialog').close();
  document.body.classList.add('printing-history');
  window.print();
};
window.addEventListener('afterprint', () => document.body.classList.remove('printing-history'));

function paperDB() {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open('researchConnectPapers',1);
    request.onupgradeneeded = () => request.result.createObjectStore('papers');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function storePaper(id,file) {
  if (!file) return;
  try {
    const db = await paperDB();
    await new Promise((resolve,reject) => {
      const tx = db.transaction('papers','readwrite');
      tx.objectStore('papers').put(file,id);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
    db.close();
    const records = readParticipants();
    const record = records.find(p => p.id === id);
    if (record) { record.hasPaper = true; localStorage.setItem(participantStorageKey,JSON.stringify(records)); }
    document.getElementById('paperFile').value = '';
  } catch (e) { alert('PDF could not be saved in browser storage.'); }
}
document.getElementById('downloadPaper').onclick = async () => {
  try {
    const db = await paperDB();
    const file = await new Promise((resolve,reject) => {
      const req = db.transaction('papers').objectStore('papers').get(selectedPaperId);
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    db.close();
    if (!file) throw new Error('Missing');
    const url = URL.createObjectURL(file); const a = document.createElement('a');
    a.href = url; a.download = file.name || 'paper.pdf'; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  } catch (e) { alert('PDF is unavailable in this browser.'); }
};
const registrationForm = document.getElementById('registrationForm');
function syncExtras() {
  const selected = registrationForm.querySelector('input[name="presentation"]:checked');
  const presenting = selected && selected.value !== 'Attendee Only';
  document.getElementById('paperExtras').hidden = !presenting;
  if (!presenting) {
    document.getElementById('abstractInput').value = '';
    document.getElementById('paperFile').value = '';
  }
}
registrationForm.addEventListener('change', syncExtras);
registrationForm.addEventListener('reset', () => setTimeout(syncExtras,0));
document.getElementById('paperFile').addEventListener('change', function () {
  const file = this.files[0];
  if (file && (!file.name.toLowerCase().endsWith('.pdf') || file.size > 5 * 1024 * 1024)) {
    this.value = ''; alert('Select a PDF smaller than or equal to 5 MB.');
  }
});
syncExtras();
const themeToggle = document.getElementById('themeToggle');
try { if (localStorage.getItem('rcTheme') === 'light') document.body.classList.add('light-theme'); } catch(e) {}
themeToggle.onclick = () => {
  document.body.classList.toggle('light-theme');
  try { localStorage.setItem('rcTheme',document.body.classList.contains('light-theme') ? 'light' : 'dark'); } catch(e) {}
};

/* Conference guide */
function updateCountdown() {
  const target = new Date('2027-11-18T09:00:00+08:00').getTime();
  const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const parts = [
    [Math.floor(seconds / 86400), 'Days'],
    [Math.floor(seconds / 3600) % 24, 'Hours'],
    [Math.floor(seconds / 60) % 60, 'Minutes'],
    [seconds % 60, 'Seconds']
  ];
  const box = document.getElementById('countdown');
  box.replaceChildren();
  for (const [value,label] of parts) {
    const item = document.createElement('div');
    const number = document.createElement('strong'); number.textContent = String(value).padStart(2,'0');
    const caption = document.createElement('span'); caption.textContent = label;
    item.append(number,caption); box.append(item);
  }
}
updateCountdown(); setInterval(updateCountdown,1000);
const programme = [
  [['09:00','Opening ceremony'],['10:30','Research keynote'],['13:00','Networking lunch'],['14:30','Research panels']],
  [['09:30','Oral presentations'],['11:30','Research discussions'],['14:00','Poster session']],
  [['10:00','Research workshops'],['13:00','Collaborative sessions'],['16:00','Closing session']]
];
function showDay(day) {
  const area = document.getElementById('dayProgramme'); area.replaceChildren();
  for (const [time,title] of programme[day]) {
    const line = document.createElement('p'); line.textContent = time + ' · ' + title; area.append(line);
  }
  document.querySelectorAll('[data-day]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.day === String(day))));
}
document.querySelectorAll('[data-day]').forEach(button => button.onclick = () => showDay(button.dataset.day));
showDay(0);
document.getElementById('brochure').onclick = () => {
  const brochure = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Research Connect Brochure</title><body><h1>Research Connect 2027</h1><h2>Global Research &amp; Innovation Conference</h2><p>18–20 November 2027 · Grand Meridian Convention Center, Singapore</p><h2>Programme</h2><p>Day 1: Opening and keynote</p><p>Day 2: Oral and poster presentations</p><p>Day 3: Workshops and closing</p><h2>Illustrative fees</h2><p>Student SGD 80 · Research Scholar SGD 120 · Faculty SGD 180 · Professional SGD 240</p><p>Fictional college project demonstration.</p></body></html>';
  const url = URL.createObjectURL(new Blob([brochure],{type:'text/html'}));
  const link = document.createElement('a'); link.href = url; link.download = 'Research-Connect-Brochure.html'; link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const status = document.getElementById('contactStatus');
  try {
    const queries = JSON.parse(localStorage.getItem('rcDemoQueries') || '[]');
    queries.push({...data,date:new Date().toISOString()});
    localStorage.setItem('rcDemoQueries',JSON.stringify(queries));
    status.textContent = 'Demo query saved in this browser.';
    event.currentTarget.reset();
  } catch(e) { status.textContent = 'Browser storage unavailable. Query was not saved.'; }
});
document.getElementById('certificate').onclick = () => document.getElementById('certificateDialog').showModal();
document.getElementById('closeCertificate').onclick = () => document.getElementById('certificateDialog').close();

/* Local dashboard status editing */
const originalShowHistory = showHistory;
showHistory = function(record) {
  originalShowHistory(record);
  document.getElementById('registrationStatus').value = record.status || 'Confirmed';
  document.getElementById('reviewStatus').value = record.review || (record.paperTitle ? 'Submitted' : 'Not applicable');
  document.getElementById('reviewStatus').disabled = !record.paperTitle;
};
document.getElementById('saveStatus').onclick = () => {
  try {
    const records = readParticipants();
    const record = records.find(p => p.id === selectedPaperId);
    if (!record) return;
    record.status = document.getElementById('registrationStatus').value;
    record.review = document.getElementById('reviewStatus').value;
    localStorage.setItem(participantStorageKey,JSON.stringify(records));
    document.getElementById('historyDialog').close();
    renderParticipants();
    document.getElementById('listStatus').textContent += ' · Status updated.';
  } catch(e) { alert('Browser storage unavailable.'); }
};

document.querySelectorAll('#mobileMenu a').forEach(link => link.addEventListener('click', () => {
  const toggle = document.getElementById('menuToggle');
  if (toggle && toggle.getAttribute('aria-expanded') === 'true') toggle.click();
}));

/* Local participant services */
function makeQrSvg(text) {
  // QR Code version 1, byte mode, error correction L, mask 0.
  const bytes = Array.from(text, c => c.charCodeAt(0));
  if (bytes.length > 17 || bytes.some(v => v > 127)) throw Error('ID exceeds QR capacity');
  const bits = [];
  function append(value, n) { for (let i=n-1;i>=0;i--) bits.push((value >>> i)&1); }
  append(4,4); append(bytes.length,8);
  bytes.forEach(v => append(v,8));
  append(0,Math.min(4,152-bits.length));
  while (bits.length%8) bits.push(0);
  const data=[];
  for (let i=0;i<bits.length;i+=8) data.push(bits.slice(i,i+8).reduce((a,b)=>(a<<1)|b,0));
  for (let pad=0;data.length<19;pad++) data.push(pad%2 ? 0x11 : 0xec);
  function multiply(a,b) {
    let z=0;
    for (let i=7;i>=0;i--) { z=(z<<1)^((z>>>7)*0x11d); z^=((b>>>i)&1)*a; }
    return z;
  }
  const divisor=Array(7).fill(0); divisor[6]=1;
  let root=1;
  for (let i=0;i<7;i++) {
    for (let j=0;j<7;j++) {
      divisor[j]=multiply(divisor[j],root);
      if (j+1<7) divisor[j]^=divisor[j+1];
    }
    root=multiply(root,2);
  }
  const ecc=Array(7).fill(0);
  for (const v of data) {
    const factor=v^ecc.shift(); ecc.push(0);
    for (let i=0;i<7;i++) ecc[i]^=multiply(divisor[i],factor);
  }
  const grid=Array.from({length:21},()=>Array(21).fill(-1));
  function set(x,y,v) { if (x>=0 && x<21 && y>=0 && y<21) grid[y][x]=v; }
  for (let i=0;i<21;i++) { set(6,i,1-i%2); set(i,6,1-i%2); }
  for (const [cx,cy] of [[3,3],[17,3],[3,17]]) {
    for (let dy=-4;dy<=4;dy++) for (let dx=-4;dx<=4;dx++) {
      const dist=Math.max(Math.abs(dx),Math.abs(dy));
      set(cx+dx,cy+dy,dist!==2 && dist!==4 ? 1 : 0);
    }
  }
  const format=0x77c4;
  const bit=i=>(format>>>i)&1;
  for (let i=0;i<6;i++) set(8,i,bit(i));
  set(8,7,bit(6)); set(8,8,bit(7)); set(7,8,bit(8));
  for (let i=9;i<15;i++) set(14-i,8,bit(i));
  for (let i=0;i<8;i++) set(20-i,8,bit(i));
  for (let i=8;i<15;i++) set(8,6+i,bit(i));
  set(8,13,1);
  const stream=data.concat(ecc).flatMap(v=>Array.from({length:8},(_,i)=>(v>>>(7-i))&1));
  let index=0, upward=true;
  for (let right=20;right>=1;right-=2) {
    if (right===6) right=5;
    for (let vert=0;vert<21;vert++) {
      const y=upward ? 20-vert : vert;
      for (let j=0;j<2;j++) {
        const x=right-j;
        if (grid[y][x]!==-1) continue;
        set(x,y,(stream[index++] || 0)^((x+y)%2===0 ? 1 : 0));
      }
    }
    upward=!upward;
  }
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 29 29'); svg.setAttribute('role','img');
  svg.setAttribute('aria-label','QR code containing registration ID');
  const bg=document.createElementNS(ns,'rect');
  bg.setAttribute('width','29'); bg.setAttribute('height','29'); bg.setAttribute('fill','white'); svg.append(bg);
  let path='';
  for (let y=0;y<21;y++) for (let x=0;x<21;x++) if (grid[y][x]===1) path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
  const ink=document.createElementNS(ns,'path'); ink.setAttribute('d',path); ink.setAttribute('fill','#000'); svg.append(ink);
  return svg;
}

const passDialog=document.getElementById('passDialog');
function openPass(record) {
  document.getElementById('passName').textContent=record.name || record.fullName || '';
  document.getElementById('passId').textContent=record.id;
  document.getElementById('passCategory').textContent=record.category || '';
  const qr=document.getElementById('passQr'); qr.replaceChildren();
  try { qr.append(makeQrSvg(record.id)); } catch(e) { qr.textContent='QR unavailable for this ID.'; }
  passDialog.showModal();
}
document.getElementById('closePass').onclick=()=>passDialog.close();
document.getElementById('printPass').onclick=()=>{
  const area=document.getElementById('passPrint');
  area.replaceChildren(document.getElementById('passSheet').cloneNode(true));
  area.querySelector('[id="passSheet"]').removeAttribute('id');
  passDialog.close(); document.body.classList.add('printing-pass'); window.print();
};
window.addEventListener('afterprint',()=>document.body.classList.remove('printing-pass'));
document.getElementById('passFromAck').onclick=()=>{
  const id=document.getElementById('ackRegId').textContent;
  openPass({id,name:document.getElementById('ackName').textContent,category:document.getElementById('ackCategory').textContent});
};
document.getElementById('passFromHistory').onclick=()=>{
  const record=readParticipants().find(p=>p.id===selectedPaperId);
  if (record) { document.getElementById('historyDialog').close(); openPass(record); }
};
document.getElementById('trackingForm').onsubmit=event=>{
  event.preventDefault();
  const id=document.getElementById('trackingId').value.trim().toUpperCase();
  const result=document.getElementById('trackingResult');
  try {
    const record=readParticipants().find(p=>p.id.toUpperCase()===id);
    result.textContent=record ? 'Registration: '+(record.status || 'Confirmed')+' · Paper: '+(record.paperTitle ? (record.review || 'Submitted') : 'Not applicable') : 'No matching registration in this browser.';
  } catch(e) { result.textContent='Browser storage unavailable.'; }
};
function drawChart(id,entries) {
  const host=document.getElementById(id); host.replaceChildren();
  const max=Math.max(1,...entries.map(e=>e[1]));
  for (const [label,count] of entries) {
    const row=document.createElement('div'); row.className='chart-row';
    const caption=document.createElement('div'); caption.textContent=label+' · '+count;
    const track=document.createElement('div'); track.className='chart-track';
    const bar=document.createElement('div'); bar.className='chart-bar'; bar.style.width=(count/max*100)+'%';
    track.append(bar); row.append(caption,track); host.append(row);
  }
}
function updateCharts() {
  let records=[];
  try { records=readParticipants(); } catch(e) {}
  drawChart('categoryChart',['Student','Research Scholar','Faculty','Professional'].map(c=>[c,records.filter(p=>p.category===c).length]));
  drawChart('presentationChart',['Oral Presentation','Poster Presentation','Attendee Only'].map(c=>[c,records.filter(p=>p.preference===c).length]));
  const dates=new Map();
  for (const p of records) dates.set(p.date || 'Unknown',(dates.get(p.date || 'Unknown') || 0)+1);
  drawChart('dateChart',dates.size ? Array.from(dates.entries()).slice(-10) : [['No registrations',0]]);
}
const previousRenderParticipants=renderParticipants;
renderParticipants=function() { previousRenderParticipants(); updateCharts(); };
document.getElementById('seedDemo').onclick=()=>{
  try {
    const records=readParticipants();
    if (records.some(p=>p.sample)) {
      document.getElementById('seedStatus').textContent='Sample participants already exist.'; return;
    }
    const samples=[['Aarav Mehta','Student','Oral Presentation'],['Maya Sen','Faculty','Poster Presentation'],['Riya Shah','Research Scholar','Oral Presentation'],['Kabir Rao','Professional','Attendee Only']];
    samples.forEach(([name,category,preference],i)=>records.push({
      id:'RC2027-DEMO-000'+i,name,category,preference,date:new Date().toLocaleDateString(),
      paperTitle:preference==='Attendee Only' ? '' : 'Sample research paper',sample:true,status:'Confirmed'
    }));
    localStorage.setItem(participantStorageKey,JSON.stringify(records));
    renderParticipants(); document.getElementById('seedStatus').textContent='Four fictional sample participants added.';
  } catch(e) { document.getElementById('seedStatus').textContent='Browser storage unavailable.'; }
};
updateCharts();
document.getElementById('localUpdates').textContent='Local demo noticeboard · Check the schedule for session times.';

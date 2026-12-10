/**
 * Initialize the date range slider
 * @param {Object} options Configuration options
 */
function initDateRangeSlider(options) {
    const minYear = options.minYear || 1910;
    const maxYear = options.maxYear || 1950;
    const startYear = options.startYear || minYear;
    const endYear = options.endYear || maxYear;
    const autoSubmit = options.autoSubmit || false;
    
    // Load jQuery UI if not already loaded
    if (typeof jQuery.ui === 'undefined') {
        loadJQueryUI(() => {
            setupSlider(minYear, maxYear, startYear, endYear, autoSubmit);
        });
    } else {
        setupSlider(minYear, maxYear, startYear, endYear, autoSubmit);
    }
}

/**
 * Load jQuery UI if not already loaded
 * @param {Function} callback Function to call when loaded
 */
function loadJQueryUI(callback) {
    
    // Load JS
    if (typeof jQuery.ui === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/jquery-ui-dist@1.13.2/jquery-ui.min.js';
        script.onload = callback;
        document.head.appendChild(script);
    } else {
        callback();
    }
}

// Wait this long after the last arrow key before searching, so a keyboard
// user can step through several years without the page reloading each time.
var DATE_RANGE_KEY_DELAY = 1000;
var DATE_RANGE_REFOCUS_KEY = 'searchFilterPlusRefocusHandle';

/**
 * Set up the slider with jQuery UI
 */
function setupSlider(minYear, maxYear, startYear, endYear, autoSubmit) {
    var submitTimer = null;

    function submitForm() {
        jQuery("#date-range-form").submit();
    }

    jQuery("#date-range-slider").slider({
        range: true,
        min: minYear,
        max: maxYear,
        values: [startYear, endYear],
        slide: function(event, ui) {
            updateDateDisplay(ui.values[0], ui.values[1]);
            updateAria(ui.values);
        },
        change: function(event, ui) {
            if (!event.originalEvent) {
                return; // Set by code, not by the visitor
            }

            updateDateDisplay(ui.values[0], ui.values[1]);
            updateAria(ui.values);

            if (!autoSubmit) {
                return;
            }

            if (/^key/.test(event.originalEvent.type)) {
                // Keyboard: wait for a pause, then search and put focus
                // back on the same handle after the page reloads.
                clearTimeout(submitTimer);
                var index = jQuery(ui.handle).index('#date-range-slider .ui-slider-handle');
                submitTimer = setTimeout(function() {
                    try {
                        sessionStorage.setItem(DATE_RANGE_REFOCUS_KEY, String(index));
                    } catch (e) {}
                    submitForm();
                }, DATE_RANGE_KEY_DELAY);
            } else {
                // Mouse or touch: search when the handle is let go, as before.
                submitForm();
            }
        }
    });

    // Initialize display
    updateDateDisplay(startYear, endYear);

    // Handle reset button
    jQuery(".reset-date-range").on('click', function() {
        jQuery("#date-range-slider").slider('values', [minYear, maxYear]);
        updateDateDisplay(minYear, maxYear);
        updateAria([minYear, maxYear]);

        if (autoSubmit) {
            submitForm();
        }
    });

    // Add keyboard accessibility
    addKeyboardSupport();
}

/**
 * Update the date display and hidden inputs
 */
function updateDateDisplay(start, end) {
    jQuery("#date-start-display").text(start);
    jQuery("#date-end-display").text(end);
    jQuery("#date-start").val(start);
    jQuery("#date-end").val(end);
}

/**
 * Tell screen readers the current year on each handle
 */
function updateAria(values) {
    jQuery("#date-range-slider .ui-slider-handle").each(function(index) {
        this.setAttribute('aria-valuenow', values[index]);
        this.setAttribute('aria-valuetext', String(values[index]));
    });
}

/**
 * Add keyboard accessibility to the slider.
 *
 * jQuery UI already moves the handles with the arrow keys, Home, End,
 * Page Up and Page Down, so this only adds the screen reader attributes.
 */
function addKeyboardSupport() {
    var slider = jQuery("#date-range-slider");
    var handles = slider.find('.ui-slider-handle');

    handles.each(function(index) {
        this.setAttribute('tabindex', '0');
        this.setAttribute('role', 'slider');
        this.setAttribute('aria-valuemin', slider.slider('option', 'min'));
        this.setAttribute('aria-valuemax', slider.slider('option', 'max'));
        this.setAttribute('aria-label', index === 0 ? 'Start year' : 'End year');
        // Add classes to distinguish handles for styling
        this.classList.add(index === 0 ? 'handle-start' : 'handle-end');
    });

    updateAria(slider.slider('values'));

    // After a keyboard search, put focus back on the handle that was moved,
    // if it is on screen (on phones the filter panel may be closed).
    var refocus = null;
    try {
        refocus = sessionStorage.getItem(DATE_RANGE_REFOCUS_KEY);
        sessionStorage.removeItem(DATE_RANGE_REFOCUS_KEY);
    } catch (e) {}
    if (refocus !== null) {
        var handle = handles.get(parseInt(refocus, 10));
        if (handle && handle.offsetParent !== null) {
            handle.focus();
        }
    }
}

//mapping of view IDs to their corresponding DOM elements
const views = {
    home: document.getElementById('home'),
    faq: document.getElementById('faq'),
    contact: document.getElementById('contact')
};

//mapping of link IDs to their corresponding DOM elements
const navLinks = {
    home: document.getElementById('home-link'),
    faq: document.getElementById('faq-link'),
    contact: document.getElementById('contact-link')
};

//mapping of view IDs to their corresponding titles for the document title
const titles = {
    home: 'Home',
    faq: 'FAQ',
    contact: 'Contact'
};

const $eventModal = document.getElementById('event-modal');
const $eventModalTitle = document.getElementById('event-modal-title');
const $eventModalImage = document.getElementById('event-modal-image');
const $eventModalDescription = document.getElementById('event-modal-description');
const $eventModalClose = document.querySelector('.modal-close');

const eventLinks = [...document.querySelectorAll('.event-link')];
let modalTrigger = null;

function showEventModal(trigger, title, imageSrc, imageAlt, description) {
    $eventModalTitle.textContent = title;
    $eventModalImage.src = imageSrc;
    $eventModalImage.alt = imageAlt;
    $eventModalDescription.textContent = description;
    modalTrigger = trigger;
    $eventModal.showModal();
}

$eventModalClose.addEventListener('click', () => {
    $eventModal.close();
});

$eventModal.addEventListener('close', () => {
    modalTrigger?.focus();
});



//get the view ID from the current URL hash, defaulting to 'home' if not found
function getViewFromHash() {
    const viewId = window.location.hash.slice(1);
    return Object.hasOwn(views, viewId) ? viewId : 'home';
}

function setActiveView(viewId, moveFocus = false) {
    //hide all views
    for (const view in views) {
        views[view].style.display = 'none';
    }
    //deactivate all links
    for (const link in navLinks) {
        navLinks[link].classList.remove('active');
        navLinks[link].removeAttribute('aria-current');
    }
    //show the active view and update the title
    views[viewId].style.display = 'block';
    document.title = `${titles[viewId]} - Algonquin Community Events`;
    //activate the corresponding link
    const activeLink = navLinks[viewId];
    activeLink.classList.add('active');
    activeLink.setAttribute('aria-current', 'page');
    //move focus to the active view's heading if requested
    if (moveFocus) {

        views[viewId].querySelector('h1').focus();
    }
}
//initialize the view based on the current hash
setActiveView(getViewFromHash());

//add click event listeners to navigation links
for (const viewId in views) {
    const link = navLinks[viewId];

    link.addEventListener('click', (event) => {
        event.preventDefault();

        if (window.location.hash === `#${viewId}`) {
            setActiveView(viewId, true);
            return;
        }

        window.location.hash = viewId;
    });
}

//handle hash changes to update the active view
window.addEventListener('hashchange', () => {
    const viewId = window.location.hash.slice(1);

    if (Object.hasOwn(views, viewId)) {
        setActiveView(viewId, true);
    }
});

//accordion functionality for FAQ section
const accordionTriggers = document.querySelectorAll('.accordion-trigger');

//add click event listeners to accordion triggers
accordionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = document.getElementById(panelId);
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
    });
});

//contact form functionality
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const errorSummary = document.getElementById('error-summary');
const errorSummaryTitle = document.getElementById('error-summary-title');
const errorList = document.getElementById('error-list');

const nameInput = document.getElementById('contact-name');
const emailInput = document.getElementById('contact-email');
const topicSelect = document.getElementById('contact-topic');
const roleRadios = [...document.querySelectorAll('input[name="role"]')];
const copyCheckbox = document.getElementById('contact-copy');

//each required field: the inputs it covers, where its error goes, where the summary link sends focus, and its check
const contactRules = [
    {
        inputs: [nameInput],
        errorId: 'contact-name-error',
        focusId: 'contact-name',
        validate: () => (nameInput.value.trim() ? '' : 'Enter your name.')
    },
    {
        inputs: [emailInput],
        errorId: 'contact-email-error',
        focusId: 'contact-email',
        validate: () => {
            if (!emailInput.value.trim()) return 'Enter your email address.';
            if (emailInput.validity.typeMismatch) return 'Enter an email address in the correct format, like name@example.com.';
            return '';
        }
    },
    {
        inputs: [topicSelect],
        errorId: 'contact-topic-error',
        focusId: 'contact-topic',
        validate: () => (topicSelect.value ? '' : 'Select a topic.')
    },
    {
        inputs: roleRadios,
        errorId: 'contact-role-error',
        focusId: 'role-student',
        validate: () => (roleRadios.some((radio) => radio.checked) ? '' : 'Select which best describes you.')
    }
];

//show or clear one field's inline error
function setFieldError(rule, message) {
    const error = document.getElementById(rule.errorId);

    if (message) {
        //"Error:" is read by screen readers only, so the meaning does not rely on the red colour
        error.innerHTML = '<span class="visually-hidden">Error: </span>';
        error.append(message);
        rule.inputs.forEach((input) => input.setAttribute('aria-invalid', 'true'));
    } else {
        error.textContent = '';
        rule.inputs.forEach((input) => input.removeAttribute('aria-invalid'));
    }
}

//build the error summary: a heading plus one link per problem
function showErrorSummary(errors) {
    errorList.innerHTML = '';
    errorSummaryTitle.textContent = errors.length === 1
        ? 'There is 1 problem with your request'
        : `There are ${errors.length} problems with your request`;

    errors.forEach(({ rule, message }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${rule.focusId}`;
        link.textContent = message;
        link.addEventListener('click', (event) => {
            //stop the hash from changing, because the router would treat it as a new view
            event.preventDefault();
            document.getElementById(rule.focusId).focus();
        });
        item.appendChild(link);
        errorList.appendChild(item);
    });

    errorSummary.hidden = false;
}

//clear a field's error as soon as the user changes it
contactRules.forEach((rule) => {
    rule.inputs.forEach((input) => {
        input.addEventListener('input', () => setFieldError(rule, ''));
        input.addEventListener('change', () => setFieldError(rule, ''));
    });
});

//handle contact form submission
contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    formStatus.textContent = '';

    //check every rule and collect the problems
    const errors = [];
    contactRules.forEach((rule) => {
        const message = rule.validate();
        setFieldError(rule, message);
        if (message) {
            errors.push({ rule, message });
        }
    });

    //if there are problems, show the summary and move focus to it so screen readers read the list
    if (errors.length > 0) {
        showErrorSummary(errors);
        errorSummary.focus();
        return;
    }

    //success: build the confirmation before the form is reset
    errorSummary.hidden = true;
    const name = nameInput.value.trim();
    const topic = topicSelect.options[topicSelect.selectedIndex].text;
    const copyNote = copyCheckbox.checked ? ` A copy will be sent to ${emailInput.value.trim()}.` : '';
    contactForm.reset();

    //short delay so screen readers announce the message even if it is the same as last time
    setTimeout(() => {
        formStatus.textContent = `Thanks, ${name}. Your message about "${topic}" was sent.${copyNote}`;
    }, 100);
});

//event filter for the Explore our Events buttons
const filterButtons = document.querySelectorAll('.filter-button');
const eventCards = document.querySelectorAll('.event');
const filterStatus = document.getElementById('filter-status');
const filterLabels = {
    social: 'social events',
    educational: 'educational events',
    networking: 'networking events',
    workshops: 'workshops',
    community: 'community events'
};

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        let shown = 0;

        //show only the cards that match the chosen category
        eventCards.forEach((card) => {
            const matches = filter === 'all' || card.dataset.categories.split(' ').includes(filter);
            card.hidden = !matches;
            if (matches) shown++;
        });

        //hide a whole section (and its heading) when none of its events match
        document.querySelectorAll('#home section').forEach((section) => {
            const cards = section.querySelectorAll('.event');
            if (cards.length > 0) {
                section.hidden = [...cards].every((card) => card.hidden);
            }
        });

        //mark which button is selected
        filterButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));

        //announce the result without moving focus
        filterStatus.textContent = filter === 'all'
            ? `Showing all ${shown} events.`
            : `Showing ${shown} ${filterLabels[filter]}.`;
    });
});
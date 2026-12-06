/* All selectors that should act as interactables / keyboard buttons by default */
const interactableSelectors = [
    '.interactable', // Main interactable class for ALL interactable controls (can also be manually added in code, so that's why its listed here)
    '.custom_interactable', // Manually made interactable controls via code (see 'makeKeyboardInteractable()')
    '.menu_button', // General menu button in ST
    '.right_menu_button', // Button-likes in many menus
    '.drawer-icon', // Main "menu bar" icons
    '.inline-drawer-icon', // Buttons/icons inside the drawer menus
    '.paginationjs-pages li a', // Pagination buttons
    '.group_select, .character_select, .bogus_folder_select', // Cards to select char, group or folder in character list and other places
    '.swipe_picker_block', // Swipe picker entries in the swipe history popup
    '.avatar-container', // Persona list blocks
    '.tag .tag_remove', // Remove button in removable tags
    '.bg_example', // Background elements in the background menu
    '.bg_example .jg-button, .bg_example .mobile-only-menu-toggle', // The inline buttons on the backgrounds
    '#options a', // Option entries in the popup options menu
    '.mes_buttons .mes_button', // Small inline buttons on the chat messages
    '.extraMesButtons>div:not(.mes_button)', // The extra/extension buttons inline on the chat messages
    '.swipe_left, .swipe_right', // Swipe buttons on the last message
    '.stscript_btn', // STscript buttons in the chat bar
    '.select2_choice_clickable+span.select2-container .select2-selection__choice__display', // select2 control elements if they are meant to be clickable
    '.avatar_load_preview', // Char display avatar selection
    '.bg_tabs_list .bg_tab_button', // Background tabs
    '.select_chat_block', // The blocks to select a past chat in the past chats menu
    '.select_chat_block .exportRawChatButton', // Export raw chat button in the past chats menu
    '.select_chat_block .exportChatButton', // Export chat button in the past chats menu
    '.select_chat_block .PastChat_cross', // Delete chat button in the past chats menu
    '.select_chat_block .renameChatButton', // The button to rename a past chat in the past chats menu
];

if (CSS.supports('selector(:has(*))')) {
    // Option entries in the extension menu popup that are coming from extensions
    interactableSelectors.push('#extensionsMenu div:has(.extensionsMenuExtensionButton)');
}

export const INTERACTABLE_CONTROL_CLASS = 'interactable';
export const CUSTOM_INTERACTABLE_CONTROL_CLASS = 'custom_interactable';

export const NOT_FOCUSABLE_CONTROL_CLASS = 'not_focusable';
export const DISABLED_CONTROL_CLASS = 'disabled';

let combinedInteractableSelector = '';
/** @type {Set<string>} */
let descendantTriggerClasses = new Set();
/** @type {Set<string>} */
let siblingTriggerClasses = new Set();
/** @type {Set<string>} */
let hasTriggerClasses = new Set();
let hasTriggerSelector = '';
let siblingTriggerSelector = '';
/** @type {WeakSet<Element>} */
const scrollResetContainers = new WeakSet();
/** @type {WeakSet<Element>} */
let initializedPooledCards = new WeakSet();

/**
 * Splits a selector list on top-level commas (outside parentheses).
 * @param {string} selectorList
 * @returns {string[]}
 */
function splitTopLevelSelectors(selectorList) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < selectorList.length; i++) {
        const ch = selectorList[i];
        if (ch === '(') depth++;
        else if (ch === ')') depth = Math.max(0, depth - 1);
        else if (ch === ',' && depth === 0) {
            parts.push(selectorList.slice(start, i).trim());
            start = i + 1;
        }
    }
    parts.push(selectorList.slice(start).trim());
    return parts.filter(Boolean);
}

/**
 * Adds every CSS class token found in a selector fragment into the target set.
 * @param {string} fragment
 * @param {Set<string>} targetSet
 */
function collectClassTokens(fragment, targetSet) {
    for (const match of fragment.matchAll(/\.([A-Za-z0-9_-]+)/g)) {
        targetSet.add(match[1]);
    }
}

/**
 * Rebuilds the cached combined CSS selector and role-split combinator trigger sets.
 */
function rebuildInteractableSelectorCache() {
    combinedInteractableSelector = interactableSelectors.join(', ');
    descendantTriggerClasses = new Set();
    siblingTriggerClasses = new Set();
    hasTriggerClasses = new Set();

    for (const group of interactableSelectors) {
        for (const sel of splitTopLevelSelectors(group)) {
            // Walk once to extract :has(...) contents and build a paren-stripped top-level copy
            let topLevel = '';
            for (let i = 0; i < sel.length; i++) {
                if (sel[i] === '(') {
                    const isHas = sel.slice(Math.max(0, i - 4), i).toLowerCase() === ':has';
                    let depth = 1;
                    const bodyStart = i + 1;
                    while (depth > 0 && ++i < sel.length) {
                        if (sel[i] === '(') depth++;
                        else if (sel[i] === ')') depth--;
                    }
                    if (isHas) {
                        collectClassTokens(sel.slice(bodyStart, i), hasTriggerClasses);
                    }
                } else {
                    topLevel += sel[i];
                }
            }

            // Split top-level selector into segments and their following combinators; omit rightmost subject
            const normalized = topLevel.trim().replace(/\s*([>+~])\s*/g, '$1').replace(/\s+/g, ' ');
            const segRegex = /([^\s>+~]+)([\s>+~])?/g;
            let m;
            while ((m = segRegex.exec(normalized)) !== null) {
                const [, segment, combinator] = m;
                if (!combinator) break; // rightmost subject segment
                if (combinator === '+' || combinator === '~') {
                    collectClassTokens(segment, siblingTriggerClasses);
                } else {
                    collectClassTokens(segment, descendantTriggerClasses);
                }
            }
        }
    }

    hasTriggerSelector = Array.from(hasTriggerClasses, cls => `.${cls}`).join(', ');
    siblingTriggerSelector = Array.from(siblingTriggerClasses, cls => `.${cls}`).join(', ');
}

rebuildInteractableSelectorCache();

/**
 * Returns class tokens added or removed between two class attribute strings.
 * @param {string} oldClass Previous class attribute value
 * @param {string} newClass Current class attribute value
 * @returns {string[]}
 */
function getChangedClassTokens(oldClass, newClass) {
    const oldTrimmed = oldClass.trim();
    const newTrimmed = newClass.trim();
    const oldSet = new Set(oldTrimmed ? oldTrimmed.split(/\s+/) : []);
    const newSet = new Set(newTrimmed ? newTrimmed.split(/\s+/) : []);
    const changed = [];
    for (const token of newSet) {
        if (!oldSet.has(token)) changed.push(token);
    }
    for (const token of oldSet) {
        if (!newSet.has(token)) changed.push(token);
    }
    return changed;
}

/**
 * Checks whether any ancestor of an element is in the given set, caching by parentElement.
 * @param {Element} el
 * @param {Set<Element>} set
 * @param {Map<Element, boolean>} cache
 * @returns {boolean}
 */
function hasAncestorInSet(el, set, cache) {
    const firstParent = el.parentElement;
    if (!firstParent) return false;
    const cached = cache.get(firstParent);
    if (cached !== undefined) return cached;
    let ancestor = firstParent;
    let found = false;
    while (ancestor) {
        if (set.has(ancestor)) {
            found = true;
            break;
        }
        ancestor = ancestor.parentElement;
    }
    cache.set(firstParent, found);
    return found;
}

/**
 * Checks whether an element's parent chain has 'disabled' or 'not_focusable', caching by parentElement.
 * @param {Element} el
 * @param {Map<Element, boolean>} cache
 * @returns {boolean}
 */
function hasDisabledOrNotFocusableParentCached(el, cache) {
    const firstParent = el.parentElement;
    if (!firstParent) return false;
    const cached = cache.get(firstParent);
    if (cached !== undefined) return cached;
    const disabled = hasDisabledOrNotFocusableAncestor(firstParent);
    cache.set(firstParent, disabled);
    return disabled;
}

/**
 * Checks ancestors of an element against interactable selectors (for :has(...) matches).
 * @param {Element} el
 */
function updateHasAncestors(el) {
    let ancestor = el.parentElement;
    while (ancestor) {
        if (!ancestor.classList.contains(INTERACTABLE_CONTROL_CLASS) && isKeyboardInteractable(ancestor)) {
            applyInteractableState(ancestor, true);
        }
        ancestor = ancestor.parentElement;
    }
}

/**
 * An observer that will check if any new interactables or scroll reset containers are added to the body
 * @type {MutationObserver}
 */
const observer = new MutationObserver(mutations => {
    /** @type {Set<Element>} */
    const addedElements = new Set();
    /** @type {Map<Element, string>} */
    const classMutations = new Map();

    for (let i = 0; i < mutations.length; i++) {
        const mutation = mutations[i];
        if (mutation.type === 'childList') {
            for (let j = 0; j < mutation.addedNodes.length; j++) {
                const node = mutation.addedNodes[j];
                if (node.nodeType === Node.ELEMENT_NODE && node instanceof Element) {
                    addedElements.add(node);
                }
            }
        } else if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
            const target = mutation.target;
            if (target instanceof Element && !classMutations.has(target)) {
                classMutations.set(target, mutation.oldValue ?? '');
            }
        }
    }

    /** @type {Map<Element, boolean>} */
    const parentDisabledCache = new Map();
    /** @type {Set<Element>} */
    const toProcessAdded = new Set();

    for (const node of addedElements) {
        if (!node.isConnected) continue;
        if (!classMutations.has(node) && initializedPooledCards.has(node)) {
            const cl = node.classList;
            const isDisabled = cl.contains(NOT_FOCUSABLE_CONTROL_CLASS)
                || cl.contains(DISABLED_CONTROL_CLASS)
                || hasDisabledOrNotFocusableParentCached(node, parentDisabledCache);
            if (!isDisabled) {
                continue;
            }
        }
        toProcessAdded.add(node);
    }

    /** @type {Map<Element, boolean>} */
    const parentAncestorCache = new Map();
    for (const node of toProcessAdded) {
        classMutations.delete(node);
        if (hasAncestorInSet(node, toProcessAdded, parentAncestorCache)) continue;
        handleAddedElement(node, parentDisabledCache);
    }

    for (const [target, oldClass] of classMutations) {
        if (!target.isConnected || (toProcessAdded.size > 0 && hasAncestorInSet(target, toProcessAdded, parentAncestorCache))) continue;
        handleClassChange(target, oldClass);
    }
});

/**
 * Handles newly inserted elements and their subtrees.
 * @param {Element} node
 * @param {Map<Element, boolean>} parentDisabledCache
 */
function handleAddedElement(node, parentDisabledCache) {
    const cl = node.classList;
    const isPooledCard = cl.contains('character_select') || cl.contains('group_select') || cl.contains('bogus_folder_select') || cl.contains('avatar-container');

    if (isKeyboardInteractable(node)) {
        applyInteractableState(node, true);
    }
    if (cl.contains('scroll-reset-container')) {
        applyScrollResetBehavior(node);
    }
    if (node.childElementCount > 0) {
        initializeInteractables(node);
        initializeScrollResetBehaviors(node);
    }
    if (hasTriggerSelector && (node.matches(hasTriggerSelector) || (node.childElementCount > 0 && node.querySelector(hasTriggerSelector)))) {
        updateHasAncestors(node);
    }
    if (siblingTriggerSelector && node.parentElement && node.matches(siblingTriggerSelector)) {
        initializeInteractables(node.parentElement);
    }
    if (isPooledCard) {
        const isDisabled = cl.contains(NOT_FOCUSABLE_CONTROL_CLASS)
            || cl.contains(DISABLED_CONTROL_CLASS)
            || hasDisabledOrNotFocusableParentCached(node, parentDisabledCache);
        if (isDisabled) {
            initializedPooledCards.delete(node);
        } else {
            initializedPooledCards.add(node);
        }
    }
}

/**
 * Handles class attribute mutations without scanning unrelated subtrees.
 * @param {Element} target
 * @param {string} oldClass
 */
function handleClassChange(target, oldClass) {
    const newClass = target.getAttribute('class') ?? '';
    if (oldClass === newClass) return;

    // Fast-path self-mutation echo when applyInteractableState appends .interactable
    if (!descendantTriggerClasses.has(INTERACTABLE_CONTROL_CLASS)
        && !siblingTriggerClasses.has(INTERACTABLE_CONTROL_CLASS)
        && !hasTriggerClasses.has(INTERACTABLE_CONTROL_CLASS)
        && newClass === (oldClass ? `${oldClass} ${INTERACTABLE_CONTROL_CLASS}` : INTERACTABLE_CONTROL_CLASS)
        && (target.hasAttribute('tabindex') || hasDisabledOrNotFocusableAncestor(target))) {
        return;
    }

    const changed = getChangedClassTokens(oldClass, newClass);
    if (changed.length === 0) return;

    let focusabilityChanged = false;
    let descendantChanged = false;
    let siblingChanged = false;
    let hasChanged = false;
    let scrollResetChanged = false;
    for (let i = 0; i < changed.length; i++) {
        const cls = changed[i];
        if (cls === DISABLED_CONTROL_CLASS || cls === NOT_FOCUSABLE_CONTROL_CLASS) {
            focusabilityChanged = true;
        }
        if (descendantTriggerClasses.has(cls)) {
            descendantChanged = true;
        }
        if (siblingTriggerClasses.has(cls)) {
            siblingChanged = true;
        }
        if (hasTriggerClasses.has(cls)) {
            hasChanged = true;
        }
        if (cls === 'scroll-reset-container') {
            scrollResetChanged = true;
        }
    }

    if (scrollResetChanged && target.classList.contains('scroll-reset-container')) {
        applyScrollResetBehavior(target);
    }
    if (hasChanged) {
        updateHasAncestors(target);
    }
    if (siblingChanged && target.parentElement) {
        initializeInteractables(target.parentElement);
    }
    if (descendantChanged && target.childElementCount > 0) {
        initializeInteractables(target);
    }

    if (focusabilityChanged) {
        initializedPooledCards.delete(target);
        if (target.classList.contains(INTERACTABLE_CONTROL_CLASS) || isKeyboardInteractable(target)) {
            applyInteractableState(target, true);
        }
        if (target.childElementCount > 0) {
            const descendants = target.querySelectorAll(`.${INTERACTABLE_CONTROL_CLASS}`);
            for (let i = 0; i < descendants.length; i++) {
                initializedPooledCards.delete(descendants[i]);
                applyInteractableState(descendants[i], true);
            }
        }
        return;
    }

    if (isKeyboardInteractable(target) && (!target.classList.contains(INTERACTABLE_CONTROL_CLASS) || (!target.hasAttribute('tabindex') && !hasDisabledOrNotFocusableAncestor(target)))) {
        applyInteractableState(target, true);
    }
}

/**
 * Registers an interactable class (for example for an extension) and makes it keyboard interactable.
 * Optionally apply the 'not_focusable' and 'disabled' classes if needed.
 *
 * @param {string} interactableSelector - The CSS selector for the interactable (Supports class combinations, chained via dots like <c>tag.actionable</c>, and sub selectors)
 * @param {object} [options={}] - Optional settings for the interactable
 * @param {boolean} [options.disabledByDefault=false] - Whether interactables of this class should be disabled by default
 * @param {boolean} [options.notFocusableByDefault=false] - Whether interactables of this class should not be focusable by default
 */
export function registerInteractableType(interactableSelector, { disabledByDefault = false, notFocusableByDefault = false } = {}) {
    interactableSelectors.push(interactableSelector);
    rebuildInteractableSelectorCache();
    initializedPooledCards = new WeakSet();

    const interactables = document.querySelectorAll(interactableSelector);

    for (let i = 0; i < interactables.length; i++) {
        const interactable = interactables[i];
        if (disabledByDefault) interactable.classList.add(DISABLED_CONTROL_CLASS);
        if (notFocusableByDefault) interactable.classList.add(NOT_FOCUSABLE_CONTROL_CLASS);
        applyInteractableState(interactable, true);
    }
}

/**
 * Checks if the given control is a keyboard-enabled interactable.
 *
 * @param {Element} control - The control element to check
 * @returns {boolean} Returns true if the control is a keyboard interactable, false otherwise
 */
export function isKeyboardInteractable(control) {
    return control.matches(combinedInteractableSelector);
}

/**
 * Check if the element or any parent element has 'disabled' or 'not_focusable' class.
 * @param {Element} el
 * @returns {boolean}
 */
function hasDisabledOrNotFocusableAncestor(el) {
    while (el) {
        if (el.classList.contains(NOT_FOCUSABLE_CONTROL_CLASS) || el.classList.contains(DISABLED_CONTROL_CLASS)) {
            return true;
        }
        el = el.parentElement;
    }
    return false;
}

/**
 * Applies interactable classes and tabindex state to a single control.
 * @param {Element} interactable
 * @param {boolean} [knownMatch=false] Whether the element is already known to match interactableSelectors
 */
function applyInteractableState(interactable, knownMatch = false) {
    // If this control doesn't have any of the classes, lets say the caller knows this and wants this to be a custom-enabled keyboard control.
    if (!knownMatch && !isKeyboardInteractable(interactable)) {
        interactable.classList.add(CUSTOM_INTERACTABLE_CONTROL_CLASS);
    }

    // Just for CSS styling and future reference, every keyboard interactable control should have a common class
    if (!interactable.classList.contains(INTERACTABLE_CONTROL_CLASS)) {
        interactable.classList.add(INTERACTABLE_CONTROL_CLASS);
    }

    // Set/remove the tabindex accordingly to the classes. Remembering if it had a custom value.
    if (!hasDisabledOrNotFocusableAncestor(interactable)) {
        if (!interactable.hasAttribute('tabindex')) {
            const tabIndex = interactable.getAttribute('data-original-tabindex') || '0';
            interactable.setAttribute('tabindex', tabIndex);
        }
    } else if (interactable.hasAttribute('tabindex')) {
        interactable.setAttribute('data-original-tabindex', interactable.getAttribute('tabindex'));
        interactable.removeAttribute('tabindex');
    }
}

/**
 * Makes all the given controls keyboard interactable and sets their state.
 * If the control doesn't have any of the classes, it will be set to a custom-enabled keyboard interactable.
 *
 * @param {Element[]} interactables - The controls to make interactable and set their state
 */
export function makeKeyboardInteractable(...interactables) {
    for (let i = 0; i < interactables.length; i++) {
        applyInteractableState(interactables[i], false);
    }
}

/**
 * Initializes the focusability of controls on the given element or the document
 *
 * @param {Element|Document} [element=document] - The element on which to initialize the interactable state. Defaults to the document.
 */
function initializeInteractables(element = document) {
    const interactables = element.querySelectorAll(combinedInteractableSelector);
    for (let i = 0; i < interactables.length; i++) {
        applyInteractableState(interactables[i], true);
    }
}

/**
 * Function to apply scroll reset behavior to a container
 * @param {Element} container - The container
 */
function applyScrollResetBehavior(container) {
    if (scrollResetContainers.has(container)) return;
    scrollResetContainers.add(container);
    container.addEventListener('focusout', () => {
        if (!container.classList.contains('scroll-reset-container')) return;
        setTimeout(() => {
            const focusedElement = document.activeElement;
            if (!container.contains(focusedElement)) {
                container.scrollTop = 0;
                container.scrollLeft = 0;
            }
        }, 0);
    });
}

/**
 * Initializes the scroll reset behavior on the given element or the document
 *
 * @param {Element|Document} [element=document] - The element on which to initialize the scroll reset behavior. Defaults to the document.
 */
function initializeScrollResetBehaviors(element = document) {
    const scrollResetContainersList = element.querySelectorAll('.scroll-reset-container');
    for (let i = 0; i < scrollResetContainersList.length; i++) {
        applyScrollResetBehavior(scrollResetContainersList[i]);
    }
}

/**
 * Handles keydown events on the document to trigger click on Enter key press for interactables
 *
 * @param {KeyboardEvent} event - The keyboard event
 */
function handleGlobalKeyDown(event) {
    if (event.key === 'Enter') {
        if (!(event.target instanceof HTMLElement))
            return;

        // Only count enter on this interactable if no modifier key is pressed
        if (event.altKey || event.ctrlKey || event.shiftKey)
            return;

        // Traverse up the DOM tree to find the actual interactable element
        let target = event.target;
        while (target && !isKeyboardInteractable(target)) {
            target = target.parentElement;
        }

        // Trigger click if a valid interactable is found and it's not disabled
        if (target && !target.classList.contains(DISABLED_CONTROL_CLASS)) {
            console.debug('Triggering click on keyboard-focused interactable control via Enter', target);
            target.click();
        }
    }
}

/**
 * Initializes several keyboard functionalities for ST
 */
export function initKeyboard() {
    // Start observing the body for added elements and attribute changes
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class'],
        attributeOldValue: true,
    });

    // Initialize already existing controls
    initializeInteractables();
    initializeScrollResetBehaviors();

    // Add a global keydown listener
    document.addEventListener('keydown', handleGlobalKeyDown);
}

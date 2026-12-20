/**
 * Shared module between login and main app.
 * Be careful what you import!
 */

const buttonSelectors = [
    '.menu_button',
    '.right_menu_button',
    '.mes_button',
    '.drawer-icon',
    '.inline-drawer-icon',
    '.swipe_left',
    '.swipe_right',
    '.character_select',
    '.tags .tag',
    '.jg-menu .jg-button',
    '.bg_example .mobile-only-menu-toggle',
    '.paginationjs-pages li a',
    '#show_more_messages',
].join(', ');

const listSelectors = [
    '.options-content',
    '.list-group',
    '#rm_print_characters_block',
    '#rm_group_members',
    '#rm_group_add_members',
    '.tag_view_list_tags',
    '.secretKeyManagerList',
    '.recentChatList',
    '.dataMaidCategoryContent',
    '#userList',
    '.bg_list',
].join(', ');

const listItemSelectors = [
    '.options-content .list-group-item',
    '.list-group .list-group-item',
    '#rm_print_characters_block .entity_block',
    '#rm_group_members .group_member',
    '#rm_group_add_members .group_member',
    '.tag_view_list_tags .tag_view_item',
    '.secretKeyManagerList .secretKeyManagerItem',
    '.recentChatList .recentChat',
    '.dataMaidCategoryContent .dataMaidItem',
    '#userList .userSelect',
    '.bg_list .bg_example',
].join(', ');

const toolbarSelectors = [
    '.jg-menu',
].join(', ');

const tabListSelectors = [
    '#bg_tabs .bg_tabs_list',
].join(', ');

const tabItemSelectors = [
    '#bg_tabs .bg_tabs_list .bg_tab_button',
].join(', ');

const a11yRuleEntries = [
    [buttonSelectors, 'button'],
    [listSelectors, 'list'],
    [listItemSelectors, 'listitem'],
    [toolbarSelectors, 'toolbar'],
    [tabListSelectors, 'tablist'],
    [tabItemSelectors, 'tab'],
    ['#toast-container .toast', 'status'],
];

/** @type {WeakMap<Element, boolean>} Maps pooled card -> whether it was last initialized inside #rm_print_characters_block */
const processedA11yCards = new WeakMap();

/**
 * Sets the ARIA role attribute only if it differs from the current value.
 * @param {Element} element
 * @param {string} role
 */
function setRoleIfChanged(element, role) {
    if (element.getAttribute('role') !== role) {
        element.setAttribute('role', role);
    }
}

/**
 * Checks whether an element is a pooled list card container whose static chrome
 * is already initialized after its first mount.
 * @param {Element} element
 * @returns {boolean}
 */
function isPooledCardElement(element) {
    const cl = element.classList;
    return cl.contains('character_select') || cl.contains('group_select') || cl.contains('bogus_folder_select') || cl.contains('avatar-container');
}

/**
 * Check if any ancestor of an element is already in the given set, caching by parentElement.
 * @param {Element} element Element to check.
 * @param {Set<Element>} set Set of elements already queued for processing.
 * @param {Map<Element, boolean>} cache Per-batch cache keyed by element.
 * @returns {boolean} True if an ancestor is present in the set.
 */
function hasAncestorInSet(element, set, cache) {
    const firstParent = element.parentElement;
    if (!firstParent) {
        return false;
    }
    const cached = cache.get(firstParent);
    if (cached !== undefined) {
        return cached;
    }
    let parent = firstParent;
    let found = false;
    while (parent) {
        if (set.has(parent)) {
            found = true;
            break;
        }
        parent = parent.parentElement;
    }
    cache.set(firstParent, found);
    return found;
}

/**
 * Apply accessibility rules to an element.
 * @param {Element} element Element to process.
 */
function applyA11yRules(element) {
    try {
        const inCharList = element.parentElement?.id === 'rm_print_characters_block';
        if (processedA11yCards.get(element) === inCharList) {
            return;
        }

        // Resolve the final role for element itself once (avoiding button -> listitem flip-flop)
        let selfRole = null;
        for (let i = 0; i < a11yRuleEntries.length; i++) {
            const [selector, role] = a11yRuleEntries[i];
            if (element.matches(selector)) {
                selfRole = role;
            }
        }
        if (selfRole !== null) {
            setRoleIfChanged(element, selfRole);
        }

        if (element.childElementCount > 0) {
            for (let i = 0; i < a11yRuleEntries.length; i++) {
                const [selector, role] = a11yRuleEntries[i];
                const matches = element.querySelectorAll(selector);
                for (let j = 0; j < matches.length; j++) {
                    setRoleIfChanged(matches[j], role);
                }
            }
        }

        if (isPooledCardElement(element)) {
            processedA11yCards.set(element, inCharList);
        }
    } catch (error) {
        console.error('Error applying accessibility rules to element:', element, error);
    }
}

function setAccessibilityObserver() {
    // Apply for existing elements
    applyA11yRules(document.body);

    // Setup observer for dynamic content
    const observer = new MutationObserver((mutationsList) => {
        /** @type {Set<Element>} */
        const addedElements = new Set();

        for (let i = 0; i < mutationsList.length; i++) {
            const mutation = mutationsList[i];
            if (mutation.type !== 'childList' || mutation.addedNodes.length === 0) {
                continue;
            }
            for (let j = 0; j < mutation.addedNodes.length; j++) {
                const addedNode = mutation.addedNodes[j];
                if (addedNode.nodeType === Node.ELEMENT_NODE && addedNode instanceof Element) {
                    addedElements.add(addedNode);
                }
            }
        }

        /** @type {Set<Element>} */
        const toProcess = new Set();
        for (const node of addedElements) {
            if (!node.isConnected) {
                continue;
            }
            const inCharList = node.parentElement?.id === 'rm_print_characters_block';
            if (processedA11yCards.get(node) === inCharList) {
                continue;
            }
            toProcess.add(node);
        }

        if (toProcess.size === 0) {
            return;
        }

        /** @type {Map<Element, boolean>} */
        const parentAncestorCache = new Map();
        for (const node of toProcess) {
            if (hasAncestorInSet(node, toProcess, parentAncestorCache)) {
                continue;
            }
            applyA11yRules(node);
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
}

export function initAccessibility() {
    setAccessibilityObserver();
}

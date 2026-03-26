const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=20';

const DATE_RANGE_START = new Date('2025-01-01').getTime();
const DATE_RANGE_END   = new Date('2025-07-01').getTime();

const state = {
    todos: [],
    filtered: [],
    sortCol: 'createdAt',
    sortDir: 'desc',
    filterFrom: null,
    filterTo: null,
    editingId: null
};

function randomDate() {
    const ts = DATE_RANGE_START + Math.random() * (DATE_RANGE_END - DATE_RANGE_START);
    return new Date(ts);
}

function formatDate(date) {
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
}

function parseDate(str) {
    if (!str || str.trim() === '') return null;
    const parts = str.trim().split('/');
    if (parts.length !== 3) return null;
    const [mm, dd, yyyy] = parts;
    const date = new Date(`${yyyy}-${mm}-${dd}`);
    if (isNaN(date.getTime())) return null;
    return date;
}

function applyCurrentFilter(list) {
    return list.filter(todo => {
        if (state.filterFrom && todo.createdAt < state.filterFrom) return false;
        if (state.filterTo && todo.createdAt > state.filterTo) return false;
        return true;
    });
}

function getSortedList(list) {
    return [...list].sort((a, b) => {
        let av, bv;
        if (state.sortCol === 'title') {
            av = a.title.toLowerCase();
            bv = b.title.toLowerCase();
        } else {
            av = a.createdAt.getTime();
            bv = b.createdAt.getTime();
        }
        if (av < bv) return state.sortDir === 'asc' ? -1 : 1;
        if (av > bv) return state.sortDir === 'asc' ? 1 : -1;
        return 0;
    });
}

function render() {
    updateSortArrows();
    const sorted = getSortedList(state.filtered);
    renderTable(sorted);
}

function updateSortArrows() {
    const arrowTitle    = document.getElementById('sort-arrow-title');
    const arrowCreated  = document.getElementById('sort-arrow-createdAt');

    arrowTitle.innerHTML   = '';
    arrowCreated.innerHTML = '';

    const arrow = state.sortDir === 'asc' ? '&#9650;' : '&#9660;';
    if (state.sortCol === 'title') {
        arrowTitle.innerHTML = arrow;
    } else {
        arrowCreated.innerHTML = arrow;
    }
}

function renderTable(list) {
    const tbody = document.getElementById('todo-tbody');
    tbody.innerHTML = '';

    if (list.length === 0) {
        const tr = document.createElement('tr');
        tr.className = 'row-empty';
        tr.innerHTML = '<td colspan="4">No items found.</td>';
        tbody.appendChild(tr);
        return;
    }

    list.forEach(todo => tbody.appendChild(createRow(todo)));
}

function createRow(todo) {
    const tr = document.createElement('tr');
    if (todo.completed) tr.classList.add('todo--completed');

    const tdCheck = document.createElement('td');
    tdCheck.className = 'col-check';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('data-action', 'toggle');
    checkbox.setAttribute('data-id', todo.id);
    checkbox.setAttribute('aria-label', 'Mark complete');
    tdCheck.appendChild(checkbox);

    const tdName = document.createElement('td');
    tdName.className = 'col-name';
    const nameWrapper = document.createElement('div');
    nameWrapper.className = 'td-name';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'td-name-text';
    nameSpan.title = todo.title;
    nameSpan.textContent = todo.title;

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn--icon btn-edit';
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', todo.id);
    editBtn.setAttribute('aria-label', 'Edit description');
    editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;

    nameWrapper.appendChild(nameSpan);
    nameWrapper.appendChild(editBtn);
    tdName.appendChild(nameWrapper);

    const tdDate = document.createElement('td');
    tdDate.className = 'col-date';
    tdDate.textContent = formatDate(todo.createdAt);

    const tdAction = document.createElement('td');
    tdAction.className = 'col-action';
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn--icon btn-delete';
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('data-id', todo.id);
    deleteBtn.setAttribute('aria-label', 'Delete item');
    deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
    tdAction.appendChild(deleteBtn);

    tr.appendChild(tdCheck);
    tr.appendChild(tdName);
    tr.appendChild(tdDate);
    tr.appendChild(tdAction);

    return tr;
}

function toggleSort(col) {
    if (state.sortCol === col) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
        state.sortCol = col;
        state.sortDir = 'asc';
    }
    render();
}

function applyFilter(fromInputId, toInputId) {
    const fromStr = document.getElementById(fromInputId).value;
    const toStr   = document.getElementById(toInputId).value;

    const from = parseDate(fromStr);
    const to   = parseDate(toStr);

    if (fromStr && !from) {
        alert('Invalid "from" date. Please use mm/dd/yyyy format.');
        return;
    }
    if (toStr && !to) {
        alert('Invalid "to" date. Please use mm/dd/yyyy format.');
        return;
    }

    state.filterFrom = from;
    state.filterTo   = to ? new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999) : null;
    state.filtered   = applyCurrentFilter(state.todos);
    render();
}

function resetFilter() {
    state.filterFrom = null;
    state.filterTo   = null;
    state.filtered   = [...state.todos];

    document.getElementById('filter-from').value       = '';
    document.getElementById('filter-to').value         = '';
    document.getElementById('mobile-filter-from').value = '';
    document.getElementById('mobile-filter-to').value   = '';

    render();
}

function toggleComplete(id) {
    const todo = state.todos.find(t => t.id === id);
    if (!todo) return;
    todo.completed = !todo.completed;
    state.filtered = applyCurrentFilter(state.todos);
    render();
}

function deleteTodo(id) {
    state.todos    = state.todos.filter(t => t.id !== id);
    state.filtered = state.filtered.filter(t => t.id !== id);
    if (state.editingId === id) closeSidebar();
    render();
}

function openSidebar(id) {
    const todo = state.todos.find(t => t.id === id);
    if (!todo) return;
    state.editingId = id;
    document.getElementById('sidebar-textarea').value = todo.description || '';
    document.getElementById('sidebar').classList.add('sidebar--open');
    document.getElementById('sidebar').setAttribute('aria-hidden', 'false');
}

function closeSidebar() {
    state.editingId = null;
    document.getElementById('sidebar').classList.remove('sidebar--open');
    document.getElementById('sidebar').setAttribute('aria-hidden', 'true');
}

function saveSidebar() {
    if (state.editingId === null) return;
    const todo = state.todos.find(t => t.id === state.editingId);
    if (todo) {
        todo.description = document.getElementById('sidebar-textarea').value;
    }
    closeSidebar();
}

function openFilterOverlay() {
    const fromVal = document.getElementById('filter-from').value;
    const toVal   = document.getElementById('filter-to').value;
    document.getElementById('mobile-filter-from').value = fromVal;
    document.getElementById('mobile-filter-to').value   = toVal;

    document.getElementById('filter-overlay').classList.add('filter-overlay--open');
    document.getElementById('filter-overlay').setAttribute('aria-hidden', 'false');
}

function closeFilterOverlay() {
    document.getElementById('filter-overlay').classList.remove('filter-overlay--open');
    document.getElementById('filter-overlay').setAttribute('aria-hidden', 'true');
}

async function fetchTodos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const data = await response.json();

        state.todos = data.map(item => ({
            id: item.id,
            title: item.title,
            completed: item.completed,
            createdAt: randomDate(),
            description: ''
        }));

        state.filtered = [...state.todos];
        render();
    } catch (err) {
        const tbody = document.getElementById('todo-tbody');
        tbody.innerHTML = `<tr class="row-empty"><td colspan="4">Failed to load data. Please try again.</td></tr>`;
        console.error(err);
    }
}

function wireEvents() {
    document.getElementById('btn-apply').addEventListener('click', () => {
        applyFilter('filter-from', 'filter-to');
    });

    document.getElementById('btn-reset').addEventListener('click', resetFilter);

    document.getElementById('btn-open-filters').addEventListener('click', openFilterOverlay);

    document.getElementById('btn-close-filters').addEventListener('click', closeFilterOverlay);

    document.getElementById('mobile-btn-apply').addEventListener('click', () => {
        const fromVal = document.getElementById('mobile-filter-from').value;
        const toVal   = document.getElementById('mobile-filter-to').value;
        document.getElementById('filter-from').value = fromVal;
        document.getElementById('filter-to').value   = toVal;
        applyFilter('mobile-filter-from', 'mobile-filter-to');
        closeFilterOverlay();
    });

    document.getElementById('mobile-btn-reset').addEventListener('click', () => {
        resetFilter();
        closeFilterOverlay();
    });

    document.getElementById('filter-overlay').addEventListener('click', function(e) {
        if (e.target === this) closeFilterOverlay();
    });

    document.getElementById('btn-save').addEventListener('click', saveSidebar);

    document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);

    document.querySelector('thead').addEventListener('click', function(e) {
        const th = e.target.closest('th[data-col]');
        if (th) toggleSort(th.getAttribute('data-col'));
    });

    document.getElementById('todo-tbody').addEventListener('click', function(e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const id     = parseInt(btn.getAttribute('data-id'), 10);
        const action = btn.getAttribute('data-action');
        if (action === 'edit')   openSidebar(id);
        if (action === 'delete') deleteTodo(id);
    });

    document.getElementById('todo-tbody').addEventListener('change', function(e) {
        const checkbox = e.target.closest('input[type="checkbox"][data-action="toggle"]');
        if (!checkbox) return;
        const id = parseInt(checkbox.getAttribute('data-id'), 10);
        toggleComplete(id);
    });

    document.getElementById('filter-from').addEventListener('input', function() {
        formatDateInput(this);
    });

    document.getElementById('filter-to').addEventListener('input', function() {
        formatDateInput(this);
    });

    document.getElementById('mobile-filter-from').addEventListener('input', function() {
        formatDateInput(this);
    });

    document.getElementById('mobile-filter-to').addEventListener('input', function() {
        formatDateInput(this);
    });
}

function formatDateInput(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2);
    if (value.length > 5) value = value.slice(0, 5) + '/' + value.slice(5);
    input.value = value.slice(0, 10);
}

document.addEventListener('DOMContentLoaded', function() {
    wireEvents();
    fetchTodos();
});

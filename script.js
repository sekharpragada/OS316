const nurses = [];
const queue = [];
let machineBusy = false;
let currentUser = null;
let nurseCounter = 1;
let simulationInterval = null;

const nurseNameInput = document.getElementById('nurseName');
const addNurseBtn = document.getElementById('addNurse');
const startSimBtn = document.getElementById('startSim');
const resetBtn = document.getElementById('reset');
const autoAddBtn = document.getElementById('autoAdd');
const algorithmSelect = document.getElementById('algorithm');
const machineEl = document.getElementById('machine');
const currentUserEl = document.getElementById('currentUser');
const nurseListEl = document.getElementById('nurseList');
const waitingQueueEl = document.getElementById('waitingQueue');
const logsEl = document.getElementById('logs');
const totalNursesEl = document.getElementById('totalNurses');
const inQueueEl = document.getElementById('inQueue');
const machineStatusEl = document.getElementById('machineStatus');

function log(msg) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logsEl.appendChild(entry);
    logsEl.scrollTop = logsEl.scrollHeight;
}

function updateStats() {
    totalNursesEl.textContent = nurses.length;
    inQueueEl.textContent = queue.length;
    machineStatusEl.textContent = machineBusy ? 'BUSY' : 'IDLE';
    machineStatusEl.style.color = machineBusy ? '#d32f2f' : '#0288d1';
}

function addNurse(name = null) {
    const nurseName = name || nurseNameInput.value || `Nurse ${nurseCounter}`;
    const nurse = {
        id: Date.now(),
        name: nurseName,
        state: 'idle'
    };
    nurses.push(nurse);
    nurseCounter++;
    renderNurses();
    log(`➕ ${nurseName} added.`);
    updateStats();
}

function renderNurses() {
    nurseListEl.innerHTML = '';
    nurses.forEach(nurse => {
        const div = document.createElement('div');
        div.className = `nurse ${nurse.state}`;
        div.innerHTML = `<i class="fas fa-user-nurse"></i><br>${nurse.name}<br><small>${nurse.state.toUpperCase()}</small>`;
        nurseListEl.appendChild(div);
    });
}

function renderQueue() {
    waitingQueueEl.innerHTML = '';
    queue.forEach(nurse => {
        const div = document.createElement('div');
        div.className = 'queue-item';
        div.textContent = nurse.name;
        waitingQueueEl.appendChild(div);
    });
}

function requestMachine(nurse) {
    if (machineBusy) {
        nurse.state = 'waiting';
        queue.push(nurse);
        log(`⏳ ${nurse.name} is waiting. Queue: ${queue.length}`);
    } else {
        machineBusy = true;
        currentUser = nurse;
        nurse.state = 'using';
        machineEl.classList.add('busy');
        currentUserEl.innerHTML = `Currently used by: <strong>${nurse.name}</strong>`;
        log(`✅ ${nurse.name} is now using the machine.`);
        setTimeout(() => releaseMachine(nurse), 2000 + Math.random() * 3000);
    }
    renderNurses();
    renderQueue();
    updateStats();
}

function releaseMachine(nurse) {
    machineBusy = false;
    nurse.state = 'idle';
    currentUser = null;
    machineEl.classList.remove('busy');
    currentUserEl.innerHTML = `Currently used by: <strong>None</strong>`;
    log(`🔓 ${nurse.name} released the machine.`);

    if (queue.length > 0) {
        const nextNurse = queue.shift();
        setTimeout(() => requestMachine(nextNurse), 500);
    }
    renderNurses();
    renderQueue();
    updateStats();
}

function startSimulation() {
    if (nurses.length === 0) {
        alert('Add at least one nurse first!');
        return;
    }
    if (simulationInterval) clearInterval(simulationInterval);

    const algo = algorithmSelect.value;
    log(`▶ Simulation started with ${algo.toUpperCase()} algorithm.`);

    simulationInterval = setInterval(() => {
        const idleNurses = nurses.filter(n => n.state === 'idle');
        if (idleNurses.length > 0) {
            const randomNurse = idleNurses[Math.floor(Math.random() * idleNurses.length)];
            requestMachine(randomNurse);
        }
    }, 3000);
    startSimBtn.disabled = true;
}

function resetAll() {
    nurses.length = 0;
    queue.length = 0;
    machineBusy = false;
    currentUser = null;
    nurseCounter = 1;
    if (simulationInterval) clearInterval(simulationInterval);
    simulationInterval = null;
    machineEl.classList.remove('busy');
    currentUserEl.innerHTML = `Currently used by: <strong>None</strong>`;
    renderNurses();
    renderQueue();
    logsEl.innerHTML = '<div class="log-entry">[SYSTEM] Simulation reset.</div>';
    log('System reset complete.');
    startSimBtn.disabled = false;
    updateStats();
}

function autoAddNurses() {
    for (let i = 1; i <= 5; i++) {
        addNurse(`Nurse ${nurseCounter}`);
    }
}

addNurseBtn.addEventListener('click', () => addNurse());
startSimBtn.addEventListener('click', startSimulation);
resetBtn.addEventListener('click', resetAll);
autoAddBtn.addEventListener('click', autoAddNurses);

nurseNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addNurse();
});

log('Welcome to Hospital Lab Test Machine Scheduler!');
updateStats();
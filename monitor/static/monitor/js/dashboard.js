(() => {
    const scriptEl = document.currentScript;
    const API_URL = (scriptEl && scriptEl.dataset.apiUrl) || "/api/status/";
    const MAX_SAMPLES = 30;

    const history = {
        cpu: [],
        ram: [],
    };

    let pollIntervalMs = 2000;
    let pollTimer = null;
    let isPaused = false;
    let inFlight = false;

    const el = (id) => document.getElementById(id);

    const statusBadge = el("status-badge");
    const serverStatus = el("server-status");
    const togglePollBtn = el("toggle-poll-btn");
    const togglePollLabel = el("toggle-poll-label");
    const refreshBtn = el("refresh-btn");
    const intervalSelect = el("interval-select");
    const errorBanner = el("error-banner");

    function getLevel(percent) {
        if (percent >= 85) return { cls: "is-critical", label: "Critical" };
        if (percent >= 65) return { cls: "is-warning", label: "Elevated" };
        return { cls: "is-normal", label: "Healthy" };
    }

    function applyLevel(barEl, badgeEl, percent, trackEl) {
        const { cls, label } = getLevel(percent);
        const clamped = Math.max(0, Math.min(100, Number(percent) || 0));

        if (barEl) {
            barEl.style.width = `${clamped}%`;
            barEl.classList.remove("is-normal", "is-warning", "is-critical");
            barEl.classList.add(cls);
        }

        if (badgeEl) {
            badgeEl.textContent = label;
            badgeEl.classList.remove("is-normal", "is-warning", "is-critical");
            badgeEl.classList.add(cls);
        }

        if (trackEl) {
            trackEl.setAttribute("aria-valuenow", clamped.toFixed(1));
        }
    }

    function renderSparkline(samples, lineId, areaId) {
        const lineEl = el(lineId);
        const areaEl = el(areaId);
        if (!lineEl || !areaEl || samples.length === 0) return;

        const width = 300;
        const height = 64;
        const pad = 4;
        const usableH = height - pad * 2;
        const points = samples.length === 1 ? [samples[0], samples[0]] : samples;
        const step = width / (MAX_SAMPLES - 1);
        const startX = width - (points.length - 1) * step;

        const coords = points.map((val, idx) => {
            const x = startX + idx * step;
            const clamped = Math.max(0, Math.min(100, val));
            const y = height - pad - (clamped / 100) * usableH;
            return [x.toFixed(1), y.toFixed(1)];
        });

        const linePath = coords
            .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`)
            .join(" ");

        const firstX = coords[0][0];
        const lastX = coords[coords.length - 1][0];
        const areaPath = `${linePath} L${lastX},${height} L${firstX},${height} Z`;

        lineEl.setAttribute("d", linePath);
        areaEl.setAttribute("d", areaPath);
    }

    function formatUptime(totalSeconds) {
        if (typeof totalSeconds !== "number" || totalSeconds < 0) return "—";
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);

        if (days > 0) return `${days}d ${hours}h ${mins}m`;
        if (hours > 0) return `${hours}h ${mins}m`;
        return `${mins}m`;
    }

    function setBadgeState(state, text) {
        statusBadge.classList.remove("is-checking", "is-running", "is-paused", "is-error");
        statusBadge.classList.add(state);
        serverStatus.textContent = text;
    }

    async function fetchStatus() {
        if (inFlight) return;
        inFlight = true;

        try {
            const response = await fetch(API_URL, { cache: "no-store" });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            errorBanner.hidden = true;
            if (!isPaused) {
                setBadgeState("is-running", data.server || "Running");
            }

            // Host metadata
            if (data.hostname) el("host-name").textContent = data.hostname;
            if (data.os_info) el("os-info").textContent = data.os_info;

            // CPU
            const cpu = Number(data.cpu_percent) || 0;
            el("cpu-percent").textContent = cpu.toFixed(1);
            el("cpu-cores").textContent = data.cpu_cores ?? "-";
            el("cpu-physical-cores").textContent = data.cpu_physical_cores ?? "-";
            applyLevel(el("cpu-progress"), el("cpu-badge"), cpu, el("cpu-progress-track"));

            history.cpu.push(cpu);
            if (history.cpu.length > MAX_SAMPLES) history.cpu.shift();
            renderSparkline(history.cpu, "cpu-line", "cpu-area");

            // RAM
            const ram = Number(data.ram_percent) || 0;
            el("ram-percent").textContent = ram.toFixed(1);
            el("ram-used").textContent = Number(data.ram_used_gb).toFixed(2);
            el("ram-total").textContent = Number(data.ram_total_gb).toFixed(2);
            el("ram-available").textContent = Number(data.ram_available_gb).toFixed(2);
            const freeRatio = data.ram_total_gb > 0
                ? ((data.ram_available_gb / data.ram_total_gb) * 100).toFixed(1)
                : "0.0";
            el("ram-free-ratio").textContent = `${freeRatio}% free capacity`;
            applyLevel(el("ram-progress"), el("ram-badge"), ram, el("ram-progress-track"));

            history.ram.push(ram);
            if (history.ram.length > MAX_SAMPLES) history.ram.shift();
            renderSparkline(history.ram, "ram-line", "ram-area");

            // Swap
            const swap = Number(data.swap_percent) || 0;
            el("swap-percent").textContent = swap.toFixed(1);
            el("swap-used").textContent = Number(data.swap_used_gb).toFixed(2);
            el("swap-total").textContent = Number(data.swap_total_gb).toFixed(2);
            applyLevel(el("swap-progress"), null, swap, null);

            // Disk
            const disk = Number(data.disk_percent) || 0;
            el("disk-percent").textContent = disk.toFixed(1);
            el("disk-used").textContent = Number(data.disk_used_gb).toFixed(1);
            el("disk-total").textContent = Number(data.disk_total_gb).toFixed(1);
            applyLevel(el("disk-progress"), null, disk, null);

            // Uptime & Load average
            el("uptime").textContent = formatUptime(data.uptime_seconds);
            if (Array.isArray(data.load_average)) {
                el("load-average").textContent = `Load avg: ${data.load_average.join(" / ")}`;
            } else {
                el("load-average").textContent = "Load avg: N/A (Unix only)";
            }

            // Timestamp
            const now = new Date();
            el("last-updated").textContent = now.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });
        } catch (_err) {
            setBadgeState("is-error", "Disconnected");
            errorBanner.hidden = false;
        } finally {
            inFlight = false;
        }
    }

    function restartTimer() {
        if (pollTimer) clearInterval(pollTimer);
        if (!isPaused) {
            pollTimer = setInterval(fetchStatus, pollIntervalMs);
        }
    }

    togglePollBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        togglePollLabel.textContent = isPaused ? "Resume" : "Pause";
        if (isPaused) {
            if (pollTimer) clearInterval(pollTimer);
            setBadgeState("is-paused", "Paused");
        } else {
            setBadgeState("is-running", "Running");
            fetchStatus();
            restartTimer();
        }
    });

    refreshBtn.addEventListener("click", () => {
        fetchStatus();
    });

    intervalSelect.addEventListener("change", (event) => {
        pollIntervalMs = Number(event.target.value) || 2000;
        restartTimer();
    });

    // Initial load
    fetchStatus();
    restartTimer();
})();

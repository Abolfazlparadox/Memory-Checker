# Architecture Guide

MemoryChecker is designed around a simple, zero-dependency server-rendered Django architecture with a lightweight vanilla JavaScript polling loop.

---

## System Overview

```mermaid
flowchart LR
    Browser["Browser Dashboard\n(HTML + CSS + Vanilla JS)"]
    Django["Django Server\n(memoryChecker)"]
    View["monitor.views.dashboard\n(GET /)"]
    API["monitor.views.system_status\n(GET /api/status/)"]
    PSUtil["psutil\n(OS Kernel Metrics)"]

    Browser -- "1. Initial page load" --> View
    View -- "Renders base.html + index.html" --> Browser
    Browser -- "2. Polls every 1s / 2s / 5s" --> API
    API -- "Reads CPU, RAM, Swap, Disk, Uptime" --> PSUtil
    PSUtil -- "Raw metrics" --> API
    API -- "JSON payload" --> Browser
```

---

## Components

### 1. Project Configuration (`memoryChecker/`)
- `settings.py` reads `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, and `DJANGO_ALLOWED_HOSTS` from environment variables with safe local defaults.
- `urls.py` mounts Django admin at `/admin/` and delegates root routes to `monitor.urls`.

### 2. Monitoring App (`monitor/`)
- **`views.py`**
  - `dashboard`: Renders `monitor/index.html` extending `templates/base.html`, injecting initial hostname and OS metadata.
  - `system_status`: Samples host telemetry via `psutil` and returns a structured JSON response.
- **`static/monitor/css/styles.css`**
  - Responsive CSS Grid dark theme using CSS custom properties, tabular numerals, and status-colored progress bars/pills.
- **`static/monitor/js/dashboard.js`**
  - Manages in-flight request locking to prevent overlapping polls.
  - Maintains a rolling buffer of up to 30 samples for CPU and RAM.
  - Renders smooth SVG area sparklines directly in the DOM without external libraries.
  - Provides pause/resume, manual refresh, and interval switching (`1s`, `2s`, `5s`).

### 3. Alert Thresholds

| Status | Usage Range | Visual Accent |
| :--- | :--- | :--- |
| **Healthy** | `< 65%` | Green / Cyan |
| **Elevated** | `65% – 84.9%` | Amber |
| **Critical** | `>= 85%` | Red |

---

## Production Notes

- Set `DJANGO_DEBUG=False`, a strong random `DJANGO_SECRET_KEY`, and explicit `DJANGO_ALLOWED_HOSTS`.
- Serve static files with `python manage.py collectstatic` behind WhiteNoise or a reverse proxy such as Nginx.
- Run under a WSGI/ASGI server such as Gunicorn or Uvicorn rather than `manage.py runserver`.

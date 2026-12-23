# MemoryChecker

A lightweight, real-time server and memory monitoring dashboard built with **Django** and **psutil**. No external CDN dependencies, no heavy frontend build step — just clean live observability right out of the box.

![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2%2B-092E20?logo=django&logoColor=white)
![psutil](https://img.shields.io/badge/psutil-7.2%2B-4B8BBE)
![License](https://img.shields.io/badge/License-MIT-22c55e)

---

## Screenshot

![MemoryChecker Dashboard](docs/screenshots/dashboard.png)

---

## Features

- **Live CPU & RAM Telemetry** — Real-time percentage metrics, core counts (logical & physical), used/total GB breakdowns, and dynamic threshold badges (`Healthy`, `Elevated`, `Critical`).
- **Interactive SVG Sparklines** — Smooth rolling 30-sample area charts for CPU and RAM usage with zero third-party charting libraries.
- **Extended System Metrics** — Available RAM capacity, Swap memory usage, Disk usage, System uptime, Hostname, OS version, and Load Average.
- **Polling Controls** — Pause/resume live polling, trigger manual refreshes, or switch refresh intervals (`1s`, `2s`, `5s`).
- **Resilient & Accessible UI** — Dark observability theme, tabular numerals, clear error banner on connection drop, semantic HTML with ARIA labels, and responsive grid layout.
- **Environment-Based Config** — `SECRET_KEY`, `DEBUG`, and `ALLOWED_HOSTS` configurable via environment variables.

---

## Project Structure

```text
Memory-Checker/
├── docs/
│   ├── API.md                    # REST API endpoint reference
│   ├── ARCHITECTURE.md           # System design and data flow
│   └── screenshots/
│       └── dashboard.png         # Homepage preview screenshot
├── memoryChecker/                # Django project configuration
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── monitor/                      # Monitoring Django app
│   ├── migrations/
│   ├── static/monitor/
│   │   ├── css/styles.css        # Dashboard stylesheet
│   │   └── js/dashboard.js       # Polling & SVG sparkline logic
│   ├── templates/monitor/
│   │   └── index.html            # Dashboard page template
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py                  # Unit tests for views & API
│   ├── urls.py
│   └── views.py                  # Dashboard view & JSON status API
├── templates/
│   └── base.html                 # Shared base HTML layout
├── .env.example                  # Sample environment variables
├── .gitignore
├── LICENSE                       # MIT License
├── manage.py
├── pyproject.toml                # Project metadata & dependencies
├── requirements.txt              # pip-compatible dependencies
├── uv.lock                       # uv lockfile
└── README.md
```

---

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/Abolfazlparadox/Memory-Checker.git
cd Memory-Checker
```

### 2. Install dependencies

Using **pip** (standard):

```bash
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\Activate.ps1

# Linux / macOS
source .venv/bin/activate

pip install -r requirements.txt
```

Or using **uv**:

```bash
uv sync
```

### 3. Configure environment (optional)

Copy `.env.example` and adjust values for production deployments:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DJANGO_SECRET_KEY` | dev placeholder | Django cryptographic signing key |
| `DJANGO_DEBUG` | `True` | Enable/disable Django debug mode |
| `DJANGO_ALLOWED_HOSTS` | `127.0.0.1,localhost` | Comma-separated allowed hostnames |

### 4. Run the development server

```bash
python manage.py runserver
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser.

---

## Documentation

- **[API Reference](docs/API.md)** — Full JSON schema and example response for `/api/status/`.
- **[Architecture Guide](docs/ARCHITECTURE.md)** — Component overview, polling flow, and threshold logic.

---

## Running Tests

```bash
python manage.py check
python manage.py test -v 2
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "feat: add your feature"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the [MIT License](LICENSE).

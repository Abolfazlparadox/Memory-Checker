# API Reference

MemoryChecker exposes a lightweight JSON endpoint powered by `psutil` to report live host metrics.

---

## `GET /api/status/`

Returns a snapshot of the host machine's current CPU, memory, swap, disk, uptime, and load metrics.

- **URL Name:** `monitor:system-status`
- **Method:** `GET`
- **Content-Type:** `application/json`
- **Authentication:** None (intended for local/internal monitoring; place behind auth or a reverse proxy in public deployments).

### Example Request

```bash
curl -s http://127.0.0.1:8000/api/status/ | python -m json.tool
```

### Example Response (`200 OK`)

```json
{
  "server": "Running",
  "timestamp": "2026-12-23T08:20:00.123456+00:00",
  "hostname": "server-01",
  "os_info": "Linux 6.6.0",
  "uptime_seconds": 122520,
  "cpu_percent": 18.4,
  "cpu_cores": 8,
  "cpu_physical_cores": 4,
  "ram_percent": 62.1,
  "ram_used_gb": 9.75,
  "ram_total_gb": 15.7,
  "ram_available_gb": 5.95,
  "swap_percent": 12.4,
  "swap_used_gb": 1.18,
  "swap_total_gb": 9.5,
  "disk_percent": 58.3,
  "disk_used_gb": 271.5,
  "disk_total_gb": 465.8,
  "disk_path": "/",
  "load_average": [0.42, 0.38, 0.31]
}
```

### Field Reference

| Field | Type | Description |
| :--- | :--- | :--- |
| `server` | `string` | Application status string (`"Running"`). |
| `timestamp` | `string` | UTC ISO-8601 timestamp when metrics were sampled. |
| `hostname` | `string` | Host machine name from `socket.gethostname()`. |
| `os_info` | `string` | Operating system name and release version. |
| `uptime_seconds` | `integer` | Seconds elapsed since system boot. |
| `cpu_percent` | `float` | Overall CPU utilization percentage (sampled over `0.2s`). |
| `cpu_cores` | `integer` | Number of logical CPU cores. |
| `cpu_physical_cores` | `integer` | Number of physical CPU cores. |
| `ram_percent` | `float` | Percentage of virtual memory in use. |
| `ram_used_gb` | `float` | Used RAM in gigabytes (binary GiB, rounded to 2 decimals). |
| `ram_total_gb` | `float` | Total physical RAM in gigabytes. |
| `ram_available_gb` | `float` | Available RAM in gigabytes. |
| `swap_percent` | `float` | Percentage of swap space in use. |
| `swap_used_gb` | `float` | Used swap space in gigabytes. |
| `swap_total_gb` | `float` | Total swap space in gigabytes. |
| `disk_percent` | `float` | Percentage of root disk space used. |
| `disk_used_gb` | `float` | Used disk space on `disk_path` in gigabytes. |
| `disk_total_gb` | `float` | Total disk space on `disk_path` in gigabytes. |
| `disk_path` | `string` | Root filesystem path measured (`/` on Unix, drive root on Windows). |
| `load_average` | `array<float> \| null` | 1-, 5-, and 15-minute load averages, or `null` if unavailable. |

import os
import platform
import socket
import time
from datetime import datetime, timezone

import psutil
from django.http import JsonResponse
from django.shortcuts import render


BYTES_PER_GB = 1024 ** 3


def _bytes_to_gb(value: int) -> float:
    return round(value / BYTES_PER_GB, 2)


def dashboard(request):
    """Render the real-time server and memory monitoring dashboard."""
    context = {
        "hostname": socket.gethostname(),
        "os_name": f"{platform.system()} {platform.release()}",
    }
    return render(request, "monitor/index.html", context)


def system_status(request):
    """Return current system resource metrics as JSON."""
    memory = psutil.virtual_memory()
    swap = psutil.swap_memory()
    disk_path = os.path.abspath(os.sep)
    disk = psutil.disk_usage(disk_path)
    boot_time = psutil.boot_time()

    load_average = None
    if hasattr(psutil, "getloadavg"):
        try:
            load_average = [round(value, 2) for value in psutil.getloadavg()]
        except (AttributeError, OSError):
            load_average = None

    data = {
        "server": "Running",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "hostname": socket.gethostname(),
        "os_info": f"{platform.system()} {platform.release()}",
        "uptime_seconds": max(0, int(time.time() - boot_time)),
        "cpu_percent": psutil.cpu_percent(interval=0.2),
        "cpu_cores": psutil.cpu_count(logical=True) or 1,
        "cpu_physical_cores": psutil.cpu_count(logical=False) or 1,
        "ram_percent": memory.percent,
        "ram_used_gb": _bytes_to_gb(memory.used),
        "ram_total_gb": _bytes_to_gb(memory.total),
        "ram_available_gb": _bytes_to_gb(memory.available),
        "swap_percent": swap.percent,
        "swap_used_gb": _bytes_to_gb(swap.used),
        "swap_total_gb": _bytes_to_gb(swap.total),
        "disk_percent": disk.percent,
        "disk_used_gb": _bytes_to_gb(disk.used),
        "disk_total_gb": _bytes_to_gb(disk.total),
        "disk_path": disk_path,
        "load_average": load_average,
    }

    return JsonResponse(data)

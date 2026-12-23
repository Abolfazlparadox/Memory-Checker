from django.test import TestCase
from django.urls import reverse


class MonitorViewsTests(TestCase):
    def test_dashboard_renders_successfully(self):
        response = self.client.get(reverse("monitor:dashboard"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "base.html")
        self.assertTemplateUsed(response, "monitor/index.html")
        self.assertContains(response, "MemoryChecker")
        self.assertContains(response, "CPU Usage")
        self.assertContains(response, "RAM Usage")

    def test_system_status_api_returns_expected_payload(self):
        response = self.client.get(reverse("monitor:system-status"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/json")

        payload = response.json()
        expected_keys = {
            "server",
            "timestamp",
            "hostname",
            "os_info",
            "uptime_seconds",
            "cpu_percent",
            "cpu_cores",
            "cpu_physical_cores",
            "ram_percent",
            "ram_used_gb",
            "ram_total_gb",
            "ram_available_gb",
            "swap_percent",
            "swap_used_gb",
            "swap_total_gb",
            "disk_percent",
            "disk_used_gb",
            "disk_total_gb",
            "disk_path",
            "load_average",
        }
        self.assertTrue(expected_keys.issubset(payload.keys()))
        self.assertEqual(payload["server"], "Running")
        self.assertGreaterEqual(payload["cpu_percent"], 0.0)
        self.assertLessEqual(payload["cpu_percent"], 100.0)
        self.assertGreater(payload["cpu_cores"], 0)
        self.assertGreater(payload["ram_total_gb"], 0)
        self.assertGreaterEqual(payload["uptime_seconds"], 0)
        self.assertTrue(
            payload["load_average"] is None
            or isinstance(payload["load_average"], list)
        )

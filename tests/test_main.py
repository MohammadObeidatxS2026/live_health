from backend.main import status_for_cpu


def test_cpu_status_threshold():
    assert status_for_cpu(74.9) == "healthy"
    assert status_for_cpu(75.0) == "warning"
    assert status_for_cpu(99.0) == "warning"

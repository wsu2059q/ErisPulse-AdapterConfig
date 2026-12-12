import asyncio
import time
from pathlib import Path

from ErisPulse import sdk
from ErisPulse.Core.Bases import BaseModule
from fastapi import Request
from fastapi.responses import JSONResponse

from .schemas import ADAPTER_SCHEMAS, discover_adapters, match_schema_by_platform

_MODULE_NAME = "AdapterConfig"
_TEMPLATES_DIR = Path(__file__).parent / "templates"
_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'


class Main(BaseModule):
    min_sdk_version = "2.10.0"

    def __init__(self):
        self.sdk = sdk
        self.logger = sdk.logger.get_child("AdapterConfig")

    @staticmethod
    def get_load_strategy():
        from ErisPulse.loaders import ModuleLoadStrategy
        return ModuleLoadStrategy(lazy_load=False, priority=10)

    async def on_load(self, event):
        self._register_routes()
        self._register_dashboard_view()
        self.logger.info("AdapterConfig module loaded")

    async def on_unload(self, event):
        self._unregister_routes()
        try:
            if hasattr(self.sdk, 'Dashboard') and self.sdk.Dashboard:
                self.sdk.Dashboard.unregister_view(_MODULE_NAME)
        except Exception:
            pass
        self.logger.info("AdapterConfig module unloaded")

    def _read_template(self, name):
        path = _TEMPLATES_DIR / name
        if path.exists():
            return path.read_text(encoding='utf-8')
        return ""

    def _register_dashboard_view(self):
        try:
            dashboard = self.sdk.Dashboard
            if not dashboard:
                self.logger.warning("Dashboard not available, skipping view registration")
                return
            dashboard.register_view(
                id=_MODULE_NAME,
                title="适配器配置", title_en="Adapter Config",
                icon_svg=_ICON_SVG,
                html_content=self._read_template("view.html"),
                js_content=self._read_template("view.js"),
                css_content=self._read_template("view.css"),
                loader="loadAdapterConfigView",
                group="group_tools",
            )
            self.logger.info("Dashboard view registered")
        except Exception as e:
            self.logger.warning(f"Failed to register Dashboard view: {e}")

    def _register_routes(self):
        r = self.sdk.router
        mn = _MODULE_NAME
        r.register_http_route(mn, "/api/schema", handler=self._api_schema, methods=["GET"])
        r.register_http_route(mn, "/api/config/{platform}", handler=self._api_config_get, methods=["GET"])
        r.register_http_route(mn, "/api/config/{platform}", handler=self._api_config_save, methods=["PUT"])
        r.register_http_route(mn, "/api/restart/{platform}", handler=self._api_restart, methods=["POST"])

    def _unregister_routes(self):
        r = self.sdk.router
        mn = _MODULE_NAME
        for p in ["/api/schema", "/api/config/{platform}", "/api/restart/{platform}"]:
            try:
                r.unregister_http_route(mn, p)
            except Exception:
                pass

    def _get_token(self, request: Request) -> str | None:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:]
        return request.query_params.get("token")

    def _verify_token(self, request: Request) -> bool:
        token = self._get_token(request)
        if not token:
            return False
        try:
            dashboard = self.sdk.Dashboard
            if dashboard and hasattr(dashboard, '_verify_token'):
                return dashboard._verify_token(token)
        except Exception:
            pass
        return False

    async def _api_schema(self, request: Request) -> JSONResponse:
        if not self._verify_token(request):
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        adapters = discover_adapters(self.sdk)
        return JSONResponse({
            "adapters": adapters,
            "schemas": {k: v for k, v in ADAPTER_SCHEMAS.items()},
        })

    async def _api_config_get(self, request: Request) -> JSONResponse:
        if not self._verify_token(request):
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        platform = request.path_params.get("platform", "")
        if not platform:
            return JSONResponse({"error": "platform required"}, status_code=400)
        schema_key, schema = match_schema_by_platform(platform)
        config_key = schema["config_key"] if schema else platform
        config = self.sdk.config.getConfig(config_key)
        return JSONResponse({
            "platform": platform,
            "schema_key": schema_key,
            "schema": schema,
            "config": config or {},
        })

    async def _api_config_save(self, request: Request) -> JSONResponse:
        if not self._verify_token(request):
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        body = await request.json()
        platform = request.path_params.get("platform", "")
        config_data = body.get("config", {})
        if not platform:
            return JSONResponse({"error": "platform required"}, status_code=400)
        schema_key, schema = match_schema_by_platform(platform)
        config_key = schema["config_key"] if schema else platform
        self.sdk.config.setConfig(config_key, config_data)
        self.logger.info(f"Adapter config saved: {config_key}")
        return JSONResponse({"success": True, "config_key": config_key})

    async def _api_restart(self, request: Request) -> JSONResponse:
        if not self._verify_token(request):
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        platform = request.path_params.get("platform", "")
        if not platform:
            return JSONResponse({"error": "platform required"}, status_code=400)
        adapter = self.sdk.adapter.get(platform)
        if not adapter:
            return JSONResponse({"error": "adapter not found"}, status_code=404)
        try:
            await adapter.shutdown()
            self.sdk.adapter._started_instances.discard(adapter)
            await adapter.start()
            self.sdk.adapter._started_instances.add(adapter)
            self.logger.info(f"Adapter restarted: {platform}")
            return JSONResponse({"success": True})
        except Exception as e:
            return JSONResponse({"error": str(e)}, status_code=500)

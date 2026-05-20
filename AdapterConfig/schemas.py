ADAPTER_SCHEMAS = {
    "yunhu": {
        "config_key": "Yunhu_Adapter",
        "name": "云湖", "name_en": "Yunhu",
        "type": "multi_account",
        "accounts_key": "bots",
        "account_label": "Bot", "account_label_en": "Bot",
        "account_template": [
            {"key": "bot_id", "label": "Bot ID", "label_en": "Bot ID", "type": "text", "required": True,
             "description": "机器人 ID", "description_en": "Bot unique ID"},
            {"key": "token", "label": "Token", "label_en": "Token", "type": "password", "required": True,
             "description": "机器人 Token", "description_en": "Bot API token"},
            {"key": "mode", "label": "连接模式", "label_en": "Mode", "type": "select",
             "options": ["ws", "webhook"], "default": "ws",
             "description": "ws=WebSocket, webhook=HTTP 回调", "description_en": "ws=WebSocket, webhook=HTTP callback"},
            {"key": "webhook_path", "label": "Webhook 路径", "label_en": "Webhook Path", "type": "text",
             "default": "/webhook", "description": "webhook 模式路径", "description_en": "Path for webhook mode"},
            {"key": "enabled", "label": "启用", "label_en": "Enabled", "type": "boolean", "default": True},
        ],
    },
    "yunhu_user": {
        "config_key": "YunhuUserAdapter",
        "name": "云湖(用户)", "name_en": "Yunhu User",
        "type": "multi_account",
        "accounts_key": "accounts",
        "account_label": "账号", "account_label_en": "Account",
        "global_fields": [
            {"key": "ws_reconnect_interval", "label": "重连间隔(秒)", "label_en": "Reconnect Interval (s)",
             "type": "number", "default": 30, "description": "WebSocket 重连间隔", "description_en": "WS reconnect interval"},
            {"key": "ws_timeout", "label": "超时(秒)", "label_en": "Timeout (s)",
             "type": "number", "default": 70, "description": "WebSocket 超时", "description_en": "WS timeout"},
        ],
        "account_template": [
            {"key": "email", "label": "邮箱", "label_en": "Email", "type": "text", "required": True,
             "description": "登录邮箱", "description_en": "Login email"},
            {"key": "password", "label": "密码", "label_en": "Password", "type": "password", "required": True,
             "description": "登录密码", "description_en": "Login password"},
            {"key": "platform", "label": "设备平台", "label_en": "Device Platform", "type": "text",
             "default": "windows"},
            {"key": "device_id", "label": "设备 ID", "label_en": "Device ID", "type": "text", "default": ""},
            {"key": "enabled", "label": "启用", "label_en": "Enabled", "type": "boolean", "default": True},
        ],
    },
    "telegram": {
        "config_key": "Telegram_Adapter",
        "name": "Telegram", "name_en": "Telegram",
        "type": "flat",
        "fields": [
            {"key": "token", "label": "Bot Token", "label_en": "Bot Token", "type": "password", "required": True,
             "description": "从 @BotFather 获取", "description_en": "From @BotFather"},
            {"key": "proxy_enabled", "label": "启用代理", "label_en": "Enable Proxy", "type": "boolean",
             "default": False, "description": "SOCKS 代理连接 Telegram", "description_en": "SOCKS proxy for Telegram"},
        ],
        "groups": {
            "proxy": {
                "label": "代理设置", "label_en": "Proxy Settings",
                "fields": [
                    {"key": "host", "label": "代理地址", "label_en": "Host", "type": "text", "default": "127.0.0.1"},
                    {"key": "port", "label": "代理端口", "label_en": "Port", "type": "number", "default": 1080},
                    {"key": "type", "label": "代理类型", "label_en": "Type", "type": "select",
                     "options": ["socks5", "socks4"], "default": "socks5"},
                ],
            },
        },
    },
    "onebot": {
        "config_key": "OneBotv11_Adapter",
        "name": "OneBot v11", "name_en": "OneBot v11",
        "type": "multi_account",
        "accounts_key": "accounts",
        "account_label": "账号", "account_label_en": "Account",
        "account_template": [
            {"key": "bot_id", "label": "Bot ID", "label_en": "Bot ID", "type": "text", "required": True,
             "description": "机器人 QQ 号", "description_en": "Bot QQ number"},
            {"key": "mode", "label": "运行模式", "label_en": "Mode", "type": "select",
             "options": ["server", "client"], "default": "server",
             "description": "server=监听连接, client=主动连接", "description_en": "server=listen, client=connect"},
            {"key": "server_path", "label": "服务路径", "label_en": "Server Path", "type": "text",
             "default": "/", "description": "server 模式 WS 路径", "description_en": "WS path in server mode"},
            {"key": "server_token", "label": "服务端 Token", "label_en": "Server Token", "type": "password",
             "default": "", "description": "server 模式认证", "description_en": "Auth for server mode"},
            {"key": "client_url", "label": "客户端地址", "label_en": "Client URL", "type": "url",
             "default": "ws://127.0.0.1:3001", "description": "client 模式连接地址", "description_en": "WS URL for client mode"},
            {"key": "client_token", "label": "客户端 Token", "label_en": "Client Token", "type": "password",
             "default": "", "description": "client 模式认证", "description_en": "Auth for client mode"},
            {"key": "enabled", "label": "启用", "label_en": "Enabled", "type": "boolean", "default": True},
        ],
    },
    "onebot12": {
        "config_key": "OneBotv12_Adapter",
        "name": "OneBot v12", "name_en": "OneBot v12",
        "type": "multi_account",
        "accounts_key": "accounts",
        "account_label": "账号", "account_label_en": "Account",
        "account_template": [
            {"key": "bot_id", "label": "Bot ID", "label_en": "Bot ID", "type": "text", "required": True,
             "description": "机器人 ID", "description_en": "Bot ID"},
            {"key": "mode", "label": "运行模式", "label_en": "Mode", "type": "select",
             "options": ["server", "client"], "default": "server"},
            {"key": "server_path", "label": "服务路径", "label_en": "Server Path", "type": "text",
             "default": "/onebot12"},
            {"key": "server_token", "label": "服务端 Token", "label_en": "Server Token", "type": "password", "default": ""},
            {"key": "client_url", "label": "客户端地址", "label_en": "Client URL", "type": "url",
             "default": "ws://127.0.0.1:3001"},
            {"key": "client_token", "label": "客户端 Token", "label_en": "Client Token", "type": "password", "default": ""},
            {"key": "platform", "label": "平台标识", "label_en": "Platform", "type": "text", "default": "onebot12"},
            {"key": "implementation", "label": "实现名称", "label_en": "Implementation", "type": "text", "default": "",
             "description": "如 go-cqhttp", "description_en": "e.g. go-cqhttp"},
            {"key": "enabled", "label": "启用", "label_en": "Enabled", "type": "boolean", "default": True},
        ],
    },
    "mail": {
        "config_key": "EmailAdapter",
        "name": "邮件", "name_en": "Email",
        "type": "multi_account",
        "accounts_key": "accounts",
        "account_label": "邮箱账号", "account_label_en": "Email Account",
        "global_fields": [
            {"key": "imap_server", "label": "IMAP 服务器", "label_en": "IMAP Server", "type": "text",
             "required": True, "default": "imap.example.com"},
            {"key": "imap_port", "label": "IMAP 端口", "label_en": "IMAP Port", "type": "number", "default": 993},
            {"key": "smtp_server", "label": "SMTP 服务器", "label_en": "SMTP Server", "type": "text",
             "required": True, "default": "smtp.example.com"},
            {"key": "smtp_port", "label": "SMTP 端口", "label_en": "SMTP Port", "type": "number", "default": 465},
            {"key": "ssl", "label": "SSL/TLS", "label_en": "SSL/TLS", "type": "boolean", "default": True},
            {"key": "timeout", "label": "超时(秒)", "label_en": "Timeout (s)", "type": "number", "default": 30},
            {"key": "poll_interval", "label": "轮询间隔(秒)", "label_en": "Poll Interval (s)", "type": "number", "default": 60},
            {"key": "max_retries", "label": "最大重试", "label_en": "Max Retries", "type": "number", "default": 3},
        ],
        "account_template": [
            {"key": "email", "label": "邮箱地址", "label_en": "Email", "type": "text", "required": True},
            {"key": "password", "label": "密码", "label_en": "Password", "type": "password", "required": True},
        ],
    },
    "kook": {
        "config_key": "KookAdapter",
        "name": "Kook", "name_en": "Kook",
        "type": "flat",
        "fields": [
            {"key": "token", "label": "Bot Token", "label_en": "Bot Token", "type": "password", "required": True,
             "description": "Kook 机器人 Token", "description_en": "Kook bot token"},
            {"key": "bot_id", "label": "Bot ID", "label_en": "Bot ID", "type": "text",
             "description": "可从 Token 提取", "description_en": "Can be extracted from token"},
            {"key": "compress", "label": "压缩", "label_en": "Compress", "type": "boolean", "default": True,
             "description": "WebSocket 压缩", "description_en": "WebSocket compression"},
        ],
    },
    "matrix": {
        "config_key": "Matrix_Adapter",
        "name": "Matrix", "name_en": "Matrix",
        "type": "flat",
        "fields": [
            {"key": "homeserver", "label": "服务器地址", "label_en": "Homeserver", "type": "url",
             "required": True, "default": "https://matrix.org",
             "description": "Matrix 服务器 URL", "description_en": "Matrix server URL"},
            {"key": "access_token", "label": "Access Token", "label_en": "Access Token", "type": "password",
             "description": "推荐方式", "description_en": "Recommended auth method"},
            {"key": "user_id", "label": "用户 ID", "label_en": "User ID", "type": "text", "default": "",
             "description": "如 @bot:matrix.org", "description_en": "e.g. @bot:matrix.org"},
            {"key": "password", "label": "密码", "label_en": "Password", "type": "password", "default": "",
             "description": "配合 user_id 使用", "description_en": "Used with user_id"},
            {"key": "auto_accept_invites", "label": "自动接受邀请", "label_en": "Auto Accept Invites",
             "type": "boolean", "default": True},
        ],
    },
    "qqbot": {
        "config_key": "QQBot_Adapter",
        "name": "QQ 机器人", "name_en": "QQ Bot",
        "type": "flat",
        "fields": [
            {"key": "appid", "label": "应用 ID", "label_en": "App ID", "type": "text", "required": True,
             "description": "QQ 开放平台应用 ID", "description_en": "QQ Open Platform App ID"},
            {"key": "secret", "label": "Client Secret", "label_en": "Client Secret", "type": "password",
             "required": True, "description": "QQ 开放平台密钥", "description_en": "QQ Open Platform secret"},
            {"key": "sandbox", "label": "沙箱环境", "label_en": "Sandbox", "type": "boolean", "default": False},
            {"key": "intents", "label": "事件订阅", "label_en": "Intents", "type": "text", "default": "[1,30,25]",
             "description": "事件订阅位", "description_en": "Event intent bits"},
            {"key": "gateway_url", "label": "网关地址", "label_en": "Gateway URL", "type": "url",
             "default": "wss://api.sgroup.qq.com/websocket/"},
        ],
    },
    "ideaura": {
        "config_key": "IdeauraAdapter",
        "name": "花枫咖啡馆", "name_en": "Ideaura",
        "type": "multi_account",
        "accounts_key": "accounts",
        "account_label": "账号", "account_label_en": "Account",
        "global_fields": [
            {"key": "base_url", "label": "API 地址", "label_en": "API URL", "type": "url",
             "description": "API 服务器地址", "description_en": "API server URL"},
            {"key": "ws_url", "label": "WebSocket 地址", "label_en": "WebSocket URL", "type": "url",
             "description": "WebSocket 服务器地址", "description_en": "WebSocket server URL"},
            {"key": "heartbeat_interval", "label": "心跳间隔(秒)", "label_en": "Heartbeat (s)",
             "type": "number", "description": "心跳间隔", "description_en": "Heartbeat interval"},
        ],
        "account_template": [
            {"key": "email", "label": "邮箱", "label_en": "Email", "type": "text", "required": True},
            {"key": "password", "label": "密码", "label_en": "Password", "type": "password", "required": True},
            {"key": "enabled", "label": "启用", "label_en": "Enabled", "type": "boolean", "default": True},
        ],
    },
    "sandbox": {
        "config_key": "SandboxAdapter",
        "name": "沙箱", "name_en": "Sandbox",
        "type": "flat",
        "fields": [
            {"key": "self_id", "label": "Bot ID", "label_en": "Bot ID", "type": "text", "default": "sandbox_bot"},
            {"key": "enable", "label": "启用", "label_en": "Enable", "type": "boolean", "default": True},
        ],
    },
}

FUZZY_MAP = {
    "yunhu": "yunhu",
    "yunhu_user": "yunhu_user",
    "telegram": "telegram",
    "onebot": "onebot",
    "onebot11": "onebot",
    "onebot12": "onebot12",
    "mail": "mail",
    "email": "mail",
    "kook": "kook",
    "matrix": "matrix",
    "qqbot": "qqbot",
    "qq": "qqbot",
    "ideaura": "ideaura",
    "allons": "ideaura",
    "sandbox": "sandbox",
}

_CONFIG_KEY_TO_SCHEMA = {}
for _sk, _sv in ADAPTER_SCHEMAS.items():
    _CONFIG_KEY_TO_SCHEMA[_sv["config_key"].lower()] = _sk


def match_schema_by_platform(platform_name):
    key = FUZZY_MAP.get(platform_name.lower().strip())
    if key and key in ADAPTER_SCHEMAS:
        return key, ADAPTER_SCHEMAS[key]
    return None, None


def match_schema_by_config_key(config_key):
    ck = config_key.lower().strip()
    if ck in _CONFIG_KEY_TO_SCHEMA:
        sk = _CONFIG_KEY_TO_SCHEMA[ck]
        return sk, ADAPTER_SCHEMAS[sk]
    for stored_ck, sk in _CONFIG_KEY_TO_SCHEMA.items():
        if stored_ck in ck or ck in stored_ck:
            return sk, ADAPTER_SCHEMAS[sk]
    return None, None


def discover_adapters(sdk):
    result = []

    registered = set(sdk.adapter.list_registered())
    matched_platforms = set()

    for platform in registered:
        schema_key, schema = match_schema_by_platform(platform)
        if schema:
            matched_platforms.add(platform)
            result.append({
                "platform": platform,
                "schema_key": schema_key,
                "schema": schema,
                "registered": True,
                "running": sdk.adapter.is_running(platform),
                "enabled": sdk.adapter.is_enabled(platform),
                "has_config": bool(sdk.config.getConfig(schema["config_key"])),
                "matched": True,
            })
        else:
            result.append({
                "platform": platform,
                "schema_key": None,
                "schema": None,
                "registered": True,
                "running": sdk.adapter.is_running(platform),
                "enabled": sdk.adapter.is_enabled(platform),
                "has_config": False,
                "matched": False,
            })

    try:
        cache_keys = list(sdk.config._cache.keys())
    except Exception:
        cache_keys = []

    for ck in cache_keys:
        ck_lower = ck.lower()
        if "adapter" not in ck_lower:
            continue
        schema_key, schema = match_schema_by_config_key(ck)
        if not schema:
            continue
        config = sdk.config.getConfig(ck)
        if not config or not isinstance(config, dict):
            continue
        platform = None
        for p in registered:
            sk, _ = match_schema_by_platform(p)
            if sk == schema_key:
                platform = p
                break
        if platform and platform in matched_platforms:
            continue
        result.append({
            "platform": platform or schema_key,
            "schema_key": schema_key,
            "schema": schema,
            "registered": platform is not None and platform in registered,
            "running": False,
            "enabled": False,
            "has_config": True,
            "matched": True,
            "config_only": True,
        })

    return result

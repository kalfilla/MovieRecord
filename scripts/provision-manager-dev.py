#!/usr/bin/env python3
"""Provision local synthetic Manager credentials in the development realm."""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

base = "http://keycloak:8080"
realm = "/admin/realms/movierecord-dev"
secret = os.environ.get("MR_MANAGER_ADMIN_SECRET", "movierecord")


def request(method, path, body=None, token=None):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(base + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=15) as result:
        content = result.read()
        return json.loads(content) if content else None


form = urllib.parse.urlencode({
    "grant_type": "password",
    "client_id": "admin-cli",
    "username": os.environ.get("MR_KEYCLOAK_BOOTSTRAP_USER", "admin"),
    "password": os.environ.get("MR_KEYCLOAK_BOOTSTRAP_PASSWORD", "admin"),
}).encode()
try:
    with urllib.request.urlopen(urllib.request.Request(
        base + "/realms/master/protocol/openid-connect/token", data=form), timeout=15
    ) as response:
        token = json.load(response)["access_token"]
    def api(method, path, body=None):
        return request(method, realm + path, body, token)
    clients = api("GET", "/clients?clientId=movierecord")
    client = next(c for c in clients if c["clientId"] == "movierecord")
    client.update({"redirectUris": ["http://localhost:4200/*"],
                   "webOrigins": ["http://localhost:4200"], "standardFlowEnabled": True})
    api("PUT", "/clients/" + client["id"], client)
    api("PUT", "", {
        "realm": "movierecord-dev",
        "accessTokenLifespan": 300,
        "loginTheme": "movierecord",
        "internationalizationEnabled": True,
        "supportedLocales": ["en", "es", "ca"],
        "defaultLocale": "es",
    })
    try:
        user_admin_role = api("GET", "/roles/movierecord-user-admin")
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
        api("POST", "/roles", {"name": "movierecord-user-admin"})
        user_admin_role = api("GET", "/roles/movierecord-user-admin")
    try:
        dev_role = api("GET", "/roles/movierecord-dev")
    except urllib.error.HTTPError as error:
        if error.code != 404:
            raise
        api("POST", "/roles", {"name": "movierecord-dev"})
        dev_role = api("GET", "/roles/movierecord-dev")
    catalog_role = api("GET", "/roles/movierecord-catalog-admin")
    users = api("GET", "/users?username=admin&exact=true")
    if not users:
        api("POST", "/users", {"username": "admin", "enabled": True,
                               "firstName": "Administrator",
                               "lastName": "MovieRecord", "email": "admin@example.invalid",
                               "credentials": [{"type": "password", "value": "admin",
                                                "temporary": False}]})
        users = api("GET", "/users?username=admin&exact=true")
        api("POST", "/users/" + users[0]["id"] + "/role-mappings/realm", [catalog_role, user_admin_role, dev_role])
    else:
        print("Existing admin retained; password and existing roles were not changed.")
    assigned = api("GET", "/users/" + users[0]["id"] + "/role-mappings/realm/composite")
    assigned_names = {role.get("name") for role in assigned}
    missing_roles = [role for role in (catalog_role, user_admin_role, dev_role)
                     if role.get("name") not in assigned_names]
    if missing_roles:
        api("POST", "/users/" + users[0]["id"] + "/role-mappings/realm", missing_roles)
        print("Granted missing Manager administration roles to the development admin.")
    users = api("GET", "/users?username=user&exact=true")
    if not users:
        api("POST", "/users", {"username": "user", "enabled": True,
                               "firstName": "User",
                               "lastName": "MovieRecord", "email": "user@example.invalid",
                               "credentials": [{"type": "password", "value": "user",
                                                "temporary": False}]})
    else:
        print("Existing user retained; password and roles were not changed.")
    service_id = "movierecord-manager-service"
    clients = api("GET", "/clients?clientId=" + service_id)
    if not clients:
        api("POST", "/clients", {"clientId": service_id, "enabled": True,
                                  "publicClient": False, "serviceAccountsEnabled": True,
                                  "secret": secret})
        clients = api("GET", "/clients?clientId=" + service_id)
    service = next(c for c in clients if c["clientId"] == service_id)
    account = api("GET", "/clients/" + service["id"] + "/service-account-user")
    management = next(c for c in api("GET", "/clients?clientId=realm-management")
                      if c["clientId"] == "realm-management")
    roles = [api("GET", "/clients/" + management["id"] + "/roles/" + name)
             for name in ("manage-users", "view-users", "query-users")]
    api("POST", "/users/" + account["id"] + "/role-mappings/clients/" + management["id"], roles)
    print("Development Manager realm provisioned.")
except (urllib.error.URLError, KeyError, StopIteration) as error:
    print("Manager provisioning failed:", type(error).__name__, file=sys.stderr)
    sys.exit(1)

const user = {
    "id": 2,
    "name": "umair",
    "email": "umair@gmail.com",
    "is_active": true,
    "active_context": null,
    "active_assignments": [
        {
        "id": 9,
        "assignable_type": "organization",
        "assignable_id": 1,
        "role": "super-admin",
        "permissions": [
            "core.organization.view"
        ]
        }
    ]
};

const roles = new Set<string>();
const permissions = new Set<string>();
user.active_assignments.forEach((a: any) => {
    if (a.role) roles.add(a.role);
    if (Array.isArray(a.permissions)) {
    a.permissions.forEach((p: string) => permissions.add(p));
    }
});
const extractedAbilities = { roles: Array.from(roles), permissions: Array.from(permissions) };

console.log(extractedAbilities);

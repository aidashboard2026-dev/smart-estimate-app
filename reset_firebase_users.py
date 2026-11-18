import firebase_admin
from firebase_admin import credentials, auth

cred = credentials.Certificate(
    "/run/secrets/firebase-service-account.json"
)
firebase_admin.initialize_app(cred)

uids = [
    user.uid
    for user in auth.list_users().iterate_all()
]

print(f"Firebase users found: {len(uids)}")

deleted = 0

for start in range(0, len(uids), 1000):
    batch = uids[start:start + 1000]
    result = auth.delete_users(batch)
    deleted += result.success_count

    print(
        f"Batch: {len(batch)}, "
        f"Deleted: {result.success_count}, "
        f"Failed: {result.failure_count}"
    )

print(f"Total deleted: {deleted}")

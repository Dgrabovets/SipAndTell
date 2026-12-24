"""End-to-end check of a running server: sign-in, invites, tea sessions, friends, privacy, moderation and limits

The server must run with the same bot token and with user 100 listed as an administrator:
Moderation__AdminIds=100. Usage: python tools/api_check.py
"""
import json
import sys
import time
import urllib.error
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor

import init_data
import settings

# The administrator and two ordinary people. The ordinary ones get new identifiers on every run.
ADMIN_ID = 100
FIRST_PERSON_ID = int(time.time())
SECOND_PERSON_ID = FIRST_PERSON_ID + 1
# A person without an invite.
STRANGER_ID = FIRST_PERSON_ID + 2
# Accepts one invite several times at once, and saves one session twice.
THIRD_PERSON_ID = FIRST_PERSON_ID + 3
MEMBER_PATHS = ("/api/me", "/api/evenings", "/api/catalog", "/api/drafts")
# More analyses than one person may ask for in an hour.
TOO_MANY_FILES = 40
# Two values in one string: the server's JSON reader joins them into a value without a name.
MIXED_TEA_TYPE = "Black, White"
MIXED_TIME = "Day, Evening"
# Announces a body larger than any JSON the app sends: the server must refuse it by this header, without waiting for the rest.
HUGE_BODY_HEADER = {"Content-Length": "2000000"}
# Just under the server's limits for a photo and for a file to analyse.
LARGE_PHOTO_BYTES = 4_900_000
LARGE_FILE_BYTES = 14_900_000
# Simultaneous identical requests.
PARALLEL_REQUESTS = 6
# Seconds to wait for one answer.
TIMEOUT_SECONDS = 20


# region Requests
def call(method: str,
         path: str,
         user_id: int | None = None,
         body: dict | None = None,
         headers: dict | None = None) -> tuple[int, object]:
    """Sends one request to the server

    Args:
        method: HTTP method
        path: Path starting with a slash
        user_id: Who sends it, `None` for a request without a signature
        body: JSON body
        headers: Extra headers

    Returns:
        Status code and the parsed answer, `None` when the answer is empty
    """
    request = urllib.request.Request(settings.server_url() + path, method=method, data=None if body is None else json.dumps(body).encode())
    request.add_header("Content-Type", "application/json")
    for name, value in (headers or {}).items():
        request.add_header(name, value)
    if user_id is not None:
        # The header must be ASCII, the signed string already is.
        request.add_header("Authorization", "tma " + init_data.sign(user_id, f"User {user_id}", settings.bot_token()))

    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            text = response.read().decode()
            return response.status, json.loads(text) if text else None

    except urllib.error.HTTPError as exception:
        return exception.code, None


def send_file(method: str,
              path: str,
              user_id: int,
              data: bytes | None = None) -> int:
    """Reads, uploads or removes a file

    Args:
        method: HTTP method
        path: Path starting with a slash
        user_id: Who sends it
        data: File to upload

    Returns:
        Status code
    """
    request = urllib.request.Request(settings.server_url() + path, method=method)
    request.add_header("Authorization", "tma " + init_data.sign(user_id, f"User {user_id}", settings.bot_token()))
    if data is not None:
        head = b'--check\r\nContent-Disposition: form-data; name="file"; filename="photo.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'
        request.data = head + data + b"\r\n--check--\r\n"
        request.add_header("Content-Type", "multipart/form-data; boundary=check")

    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            return response.status

    except urllib.error.HTTPError as exception:
        return exception.code


def photo(method: str,
          evening_id: str,
          user_id: int,
          data: bytes | None = None) -> int:
    """Reads, uploads or removes the packaging photo of a session

    Args:
        method: HTTP method
        evening_id: Tea session
        user_id: Who sends it
        data: File to upload

    Returns:
        Status code
    """
    return send_file(method, f"/api/evenings/{evening_id}/photos/package", user_id, data)


def friend_ids(user_id: int) -> list[int]:
    """Lists the friends of a person

    Args:
        user_id: Whose friends

    Returns:
        Telegram identifiers
    """
    return [friend["id"] for friend in call("GET", "/api/friends", user_id)[1]]


def session(tea_name: str, score: int) -> dict:
    """Body of a new tea session

    Args:
        tea_name: Name of a new tea
        score: Score from 1 to 10

    Returns:
        Request body
    """
    return {"newTeaName": tea_name, "newTeaType": "Puer", "score": score, "place": "Home", "time": "Evening",
            "mood": [0.5] * 8, "effects": [0.4] * 7, "review": "End-to-end check"}
# endregion Requests


# region Checks
def check(title: str, condition: bool) -> None:
    """Prints one result and stops on the first failure

    Args:
        title: What was checked
        condition: Whether it holds
    """
    print(("ok    " if condition else "FAIL  ") + title)
    if not condition:
        sys.exit(1)


def main() -> None:
    """Runs the whole scenario"""
    tea = f"Check tea {FIRST_PERSON_ID}"
    check("no signature is rejected", call("GET", "/api/evenings")[0] == 401)
    check_invites()

    profile = call("GET", "/api/me", FIRST_PERSON_ID)[1]
    check("profile has an invite code and no admin rights", len(profile["inviteCode"]) == 16 and not profile["isAdmin"])
    check("first person adds a session", call("POST", "/api/evenings", FIRST_PERSON_ID, session(tea, 7))[0] == 201)
    check("a score of 11 is rejected", call("POST", "/api/evenings", FIRST_PERSON_ID, session(tea, 11))[0] == 400)
    check("a number instead of a place is rejected", call("POST", "/api/evenings", FIRST_PERSON_ID, {**session(tea, 5), "place": 99})[0] == 400)
    check("a too long tea name is rejected", call("POST", "/api/evenings", FIRST_PERSON_ID, session("x" * 201, 5))[0] == 400)

    check_bad_values(tea)

    own = call("GET", "/api/evenings", FIRST_PERSON_ID)[1]
    check("first person sees one own session", len(own) == 1 and own[0]["teaName"] == tea and own[0]["score"] == 7)
    check("second person sees nothing", call("GET", "/api/evenings", SECOND_PERSON_ID)[1] == [])
    check("foreign session cannot be deleted", call("DELETE", f"/api/evenings/{own[0]['id']}", SECOND_PERSON_ID)[0] == 404)
    check("foreign pending tea is hidden", call("GET", f"/api/catalog?text={FIRST_PERSON_ID}", SECOND_PERSON_ID)[1] == [])

    call("POST", "/api/evenings", SECOND_PERSON_ID, session(tea, 9))
    check_repeated_save(tea)
    check("ratings are private before friendship", call("GET", "/api/evenings", SECOND_PERSON_ID)[1][0]["friends"] == [])
    check("invite is accepted", call("POST", "/api/friends/accept", SECOND_PERSON_ID, {"code": profile["inviteCode"]})[0] == 200)
    check("friend rating appears", call("GET", "/api/evenings", SECOND_PERSON_ID)[1][0]["friends"][0]["score"] == 7)
    check("friendship works both ways", SECOND_PERSON_ID in friend_ids(FIRST_PERSON_ID))

    edited = {**session(tea, 10), "review": "Edited"}
    check("owner edits a session", call("PUT", f"/api/evenings/{own[0]['id']}", FIRST_PERSON_ID, edited)[0] == 204)
    check("edit is saved", call("GET", "/api/evenings", FIRST_PERSON_ID)[1][0]["review"] == "Edited")

    check("ordinary person cannot moderate", call("GET", "/api/moderation/teas", FIRST_PERSON_ID)[0] == 403)
    pending = [item for item in call("GET", "/api/moderation/teas", ADMIN_ID)[1] if item["name"] == tea]
    check("administrator sees both pending teas", len(pending) == 2)
    check("administrator approves", call("POST", f"/api/moderation/teas/{pending[0]['id']}/approve", ADMIN_ID)[0] == 204)
    visible = call("GET", f"/api/catalog?text={FIRST_PERSON_ID}", ADMIN_ID)[1]
    check("approved tea is public and described", len(visible) == 1 and visible[0]["about"] is not None)

    check("friend can be removed", call("DELETE", f"/api/friends/{FIRST_PERSON_ID}", SECOND_PERSON_ID)[0] == 204)
    check("ratings disappear after removal", call("GET", "/api/evenings", SECOND_PERSON_ID)[1][0]["friends"] == [])
    check("the old invite no longer works", call("POST", "/api/friends/accept", SECOND_PERSON_ID, {"code": profile["inviteCode"]})[0] == 404)
    check("drafts list is empty", call("GET", "/api/drafts", FIRST_PERSON_ID)[1] == [])
    jpeg = b"\xff\xd8\xff\xe0check"
    check("a file that is not a JPEG is rejected", photo("PUT", own[0]["id"], FIRST_PERSON_ID, b"not a photo") == 400)
    check("owner adds a photo", photo("PUT", own[0]["id"], FIRST_PERSON_ID, jpeg) == 204)
    check("the session lists the photo", call("GET", "/api/evenings", FIRST_PERSON_ID)[1][0]["photos"] == ["Package"])
    check("the photo is private", photo("GET", own[0]["id"], SECOND_PERSON_ID) == 404 and photo("GET", own[0]["id"], FIRST_PERSON_ID) == 200)
    check("a large photo is accepted", photo("PUT", own[0]["id"], FIRST_PERSON_ID, jpeg + b"0" * LARGE_PHOTO_BYTES) == 204)
    check("a large file is analysed", send_file("POST", "/api/drafts/photo", FIRST_PERSON_ID, jpeg + b"0" * LARGE_FILE_BYTES) == 200)
    check("owner deletes a session", call("DELETE", f"/api/evenings/{own[0]['id']}", FIRST_PERSON_ID)[0] == 204)
    check("the photo goes with the session", photo("GET", own[0]["id"], FIRST_PERSON_ID) == 404)
    check("a session without a score is accepted", call("POST", "/api/evenings", FIRST_PERSON_ID, {**session(tea, 5), "score": None})[0] == 201)
    zoned = {**session(tea, 6), "drankAt": "2026-01-02T10:00:00+03:00"}
    check("a time with a zone is accepted", call("POST", "/api/evenings", FIRST_PERSON_ID, zoned)[0] == 201)
    check("the next page continues the list", call("GET", "/api/evenings?limit=1&offset=1", FIRST_PERSON_ID)[1][0]["drankAt"] == "2026-01-02T07:00:00+00:00")
    check("webhook without the secret is hidden", call("POST", "/bot/update", body={})[0] == 404)
    if settings.webhook_secret():
        check_group_chat()

    statuses = [send_file("POST", "/api/drafts/photo", SECOND_PERSON_ID, jpeg) for _ in range(TOO_MANY_FILES)]
    check("the number of analyses is limited", statuses[0] == 200 and statuses[-1] == 429)
    check("the limit is personal", send_file("POST", "/api/drafts/photo", FIRST_PERSON_ID, jpeg) == 200)


def check_invites() -> None:
    """A stranger is not let in, the administrator's invite lets people in, also when it is sent several times at once"""
    check("a stranger is not let in", all(call("GET", path, STRANGER_ID)[0] == 403 for path in MEMBER_PATHS))
    check("a wrong invite is rejected", call("POST", "/api/friends/accept", STRANGER_ID, {"code": "wrong"})[0] == 404)
    check("a wrong invite does not let in", call("GET", "/api/me", STRANGER_ID)[0] == 403)

    invite = {"code": call("GET", "/api/me", ADMIN_ID)[1]["inviteCode"]}
    for person in (FIRST_PERSON_ID, SECOND_PERSON_ID):
        check("the administrator's invite lets a person in", call("POST", "/api/friends/accept", person, invite)[0] == 200)

    with ThreadPoolExecutor(PARALLEL_REQUESTS) as pool:
        statuses = set(pool.map(lambda _: call("POST", "/api/friends/accept", THIRD_PERSON_ID, invite)[0], range(PARALLEL_REQUESTS)))

    check("simultaneous invites give no server error", 200 in statuses and statuses <= {200, 409})


def check_repeated_save(tea: str) -> None:
    """The same session sent twice is saved once, and its identifier does not open it to another person

    Args:
        tea: Start of the name of a new tea
    """
    body = {**session(f"{tea} again", 5), "id": str(uuid.uuid4())}
    statuses = [call("POST", "/api/evenings", THIRD_PERSON_ID, {**body, "score": score})[0] for score in (5, 6)]
    saved = call("GET", "/api/evenings", THIRD_PERSON_ID)[1]

    check("a repeated save makes one session", statuses == [201, 201] and [(item["id"], item["score"]) for item in saved] == [(body["id"], 6)])
    check("a foreign identifier is refused", call("POST", "/api/evenings", SECOND_PERSON_ID, body)[0] == 409)
    check("the foreign session is untouched", call("GET", "/api/evenings", THIRD_PERSON_ID)[1] == saved)


def check_bad_values(tea: str) -> None:
    """Hand-made requests are refused and break no list

    Args:
        tea: Name of the tea the first person already has
    """
    def add(changes: dict) -> int:
        """Tries to add a session with wrong values

        Args:
            changes: Fields to replace

        Returns:
            Status code
        """
        return call("POST", "/api/evenings", FIRST_PERSON_ID, {**session(tea, 5), **changes})[0]

    check("a mixed tea type is rejected", add({"newTeaName": f"{tea} mixed", "newTeaType": MIXED_TEA_TYPE}) == 400)
    check("a mixed time of day is rejected", add({"time": MIXED_TIME}) == 400)
    check("a zero character in a review is rejected", add({"review": "\0"}) == 400)
    check("a zero character in a search is rejected", call("GET", "/api/catalog?text=%00", FIRST_PERSON_ID)[0] == 400)
    check("a zero character in an invite is rejected", call("POST", "/api/friends/accept", STRANGER_ID, {"code": "\0"})[0] == 400)
    check("a huge body is refused", call("POST", "/api/evenings", FIRST_PERSON_ID, {}, HUGE_BODY_HEADER)[0] == 413)
    check("a huge webhook body is refused", call("POST", "/bot/update", body={}, headers=HUGE_BODY_HEADER)[0] == 413)
    check("the moderation list still opens", call("GET", "/api/moderation/teas", ADMIN_ID)[0] == 200)


def check_group_chat() -> None:
    """A photo sent to a group is ignored. The server answers before it would call Telegram."""
    update = {"message": {"chat": {"id": -100, "type": "group"}, "message_id": 1,
                          "from": {"id": SECOND_PERSON_ID}, "photo": [{"file_id": "photo"}]}}
    header = {"X-Telegram-Bot-Api-Secret-Token": settings.webhook_secret()}
    check("a group chat is answered", call("POST", "/bot/update", body=update, headers=header)[0] == 200)
    check("a group chat leaves no draft", call("GET", "/api/drafts", SECOND_PERSON_ID)[1] == [])
# endregion Checks


if __name__ == "__main__":
    main()

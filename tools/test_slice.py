"""M0 desk simulation, not game code or a student scoring function."""
from dataclasses import dataclass
from itertools import permutations

# At each berth, radio instructions override the old timetable only where heard.
FLEET = (("north", 1), ("north", 2), ("south", 2))
DURATION = {"story": 2, "north": 2, "south": 2,
            "one": 2, "two": 2, "hold": 2, "sail": 2}
SOURCE = {"flyer": "note", "copy": "note", "repost": "note",
          "ledger": "dock", "observation": "lookout"}


@dataclass(frozen=True)
class Event:
    old: tuple[bool, ...]    # True = sail
    expected: tuple[bool, ...]
    status: str
    berth: str
    fleet: tuple[tuple[str, int], ...] = FLEET


STORM = Event((True, True, True), (True, False, True), "hold", "north")
REOPEN = Event((False, False, False), (False, False, True), "sail", "south")
TRANSFER = Event((False,) * 4, (False, False, True, False), "sail", "south",
                 FLEET + (("south", 1),))


def transmit(event, route, reel):
    # Lamp: six seconds across both piers. Skiff: eight at the chosen pier.
    if route not in ("lamp", "north", "south"):
        raise ValueError("unknown route")
    remaining = 6 if route == "lamp" else 8
    heard = set()
    for clip in reel:
        remaining -= DURATION[clip]
        if remaining < 0:
            break
        heard.add(clip)
    ports = heard & {"north", "south"}
    tides = heard & {"one", "two"}
    commands = heard & {"sail", "hold"}
    if len(commands) != 1 or len(ports) > 1 or len(tides) > 1:
        return event.old
    return tuple(
        "sail" in commands
        if route in ("lamp", port) and (not ports or port in ports)
        and (not tides or ("one", "two")[tide - 1] in tides) else old
        for (port, tide), old in zip(event.fleet, event.old, strict=True)
    )


def corroborated(cited):
    # Check the two records cited for this claim, not inventory or mastery.
    return len(cited) == 2 and {SOURCE[name] for name in cited} == {"dock", "lookout"}


def successes(event, route):
    clips = ("story", event.berth, "two", event.status)
    return sum(transmit(event, route, reel) == event.expected for reel in permutations(clips))


@dataclass
class Dispatch:
    event: Event
    preview: tuple[bool, ...] | None = None

    def broadcast(self, route, reel):
        if self.preview is not None:
            raise ValueError("recall the pending dispatch first")
        self.preview = transmit(self.event, route, reel)

    def recall(self):
        self.preview = None
        return self.event.old


def check():
    count = 0
    for e in (STORM, REOPEN):
        message = (e.berth, "two", e.status)
        assert transmit(e, "lamp", message) == e.expected
        assert transmit(e, e.berth, ("story", *message)) == e.expected
        assert transmit(e, "lamp", ("story", *message)) == e.old
        assert transmit(e, "lamp", (*message, "story")) == e.expected
        wrong_pier = "south" if e.berth == "north" else "north"
        assert transmit(e, wrong_pier, message) == e.old
        for route in ("lamp", "north", "south"):
            for reel in permutations(("story", *message)):
                desk = Dispatch(e)
                desk.broadcast(route, reel)
                result = desk.preview
                if route == e.berth:
                    assert result == e.expected
                elif route == wrong_pier:
                    assert result == e.old
                elif reel[-1] == "story":
                    assert result == e.expected
                elif reel[-1] == e.status:
                    assert result == e.old
                elif reel[-1] == e.berth:
                    assert result == ((True, False, False) if e == STORM else (False, True, True))
                else:  # no tide: both northbound boats, but only one southbound
                    assert result == ((False, False, True) if e == STORM else e.expected)
                # Recall the dispatch before departure; boats consult the base
                # timetable, not their last tentative orders.
                assert desk.recall() == e.old
                desk.broadcast("lamp", message)
                assert desk.preview == e.expected
                count += 1
    assert transmit(STORM, "lamp", ("two", "hold")) == (True, False, False)
    assert transmit(STORM, "lamp", ("north", "hold")) == (False, False, True)
    assert transmit(STORM, "lamp", ("hold", "sail")) == STORM.old
    assert transmit(REOPEN, "lamp", ("north", "two", "hold")) != REOPEN.expected
    assert (successes(STORM, "lamp"), successes(STORM, "north")) == (6, 24)
    assert (successes(REOPEN, "lamp"), successes(REOPEN, "south")) == (12, 24)
    assert transmit(REOPEN, "south", ("sail",)) == REOPEN.expected  # false positive
    assert transmit(TRANSFER, "south", ("sail",)) != TRANSFER.expected
    assert successes(TRANSFER, "lamp") == 6
    for omitted in ("south", "two", "sail"):
        partial = tuple(clip for clip in ("south", "two", "sail") if clip != omitted)
        assert transmit(TRANSFER, "lamp", partial) != TRANSFER.expected
    assert not corroborated(SOURCE.keys())
    assert not corroborated(["flyer", "repost"])
    assert not corroborated(["copy", "observation"])
    assert corroborated(["ledger", "observation"])
    print(f"PASS: {count} M0 dispatch permutations + 24 four-boat variants; scope, cut-off, sources")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Disable Python optimization to run the assertions")
    check()

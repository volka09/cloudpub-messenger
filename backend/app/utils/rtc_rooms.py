from typing import Dict, List

class RoomStore:
    def __init__(self):
        self.rooms: Dict[str, Dict[str, List[dict]]] = {}

    def ensure(self, room_id: str):
        self.rooms.setdefault(room_id, {"offers": [], "answers": [], "candidates": []})

    def add_offer(self, room_id: str, offer: dict):
        self.ensure(room_id)
        self.rooms[room_id]["offers"].append(offer)

    def add_answer(self, room_id: str, answer: dict):
        self.ensure(room_id)
        self.rooms[room_id]["answers"].append(answer)

    def add_candidate(self, room_id: str, cand: dict):
        self.ensure(room_id)
        self.rooms[room_id]["candidates"].append(cand)

    def get(self, room_id: str):
        self.ensure(room_id)
        return self.rooms[room_id]

rooms = RoomStore()

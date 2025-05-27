from dataclasses import dataclass, asdict
from typing import List, Optional, Dict, Any
import json

@dataclass
class Process:
    name: str
    arrival_time: int
    burst_time: int
    priority: int = 1
    pid: Optional[int] = None
    
    def __post_init__(self):
        # Validate inputs
        if self.burst_time <= 0:
            raise ValueError("Burst time must be positive")
        if self.arrival_time < 0:
            raise ValueError("Arrival time cannot be negative")
        if not (1 <= self.priority <= 5):
            raise ValueError("Priority must be between 1 and 5")
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Process':
        return cls(**data)

@dataclass
class ProcessResult:
    name: str
    start_time: int
    completion_time: int
    turnaround_time: int
    waiting_time: int
    response_time: int = 0
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

class ProcessManager:
    def __init__(self):
        self.processes: List[Process] = []
        self.saved_sets: Dict[str, List[Dict]] = {}
    
    def add_process(self, process: Process) -> None:
        if any(p.name == process.name for p in self.processes):
            raise ValueError(f"Process '{process.name}' already exists")
        self.processes.append(process)
    
    def remove_process(self, index: int) -> bool:
        if 0 <= index < len(self.processes):
            del self.processes[index]
            return True
        return False
    
    def clear_processes(self) -> None:
        self.processes.clear()
    
    def save_process_set(self, name: str) -> None:
        if not name.strip():
            raise ValueError("Process set name cannot be empty")
        self.saved_sets[name] = [p.to_dict() for p in self.processes]
    
    def load_process_set(self, name: str) -> bool:
        if name in self.saved_sets:
            self.processes = [Process.from_dict(p) for p in self.saved_sets[name]]
            return True
        return False
    
    def get_saved_sets(self) -> List[str]:
        return list(self.saved_sets.keys())
    
    def get_processes_dict(self) -> List[Dict[str, Any]]:
        return [p.to_dict() for p in self.processes]

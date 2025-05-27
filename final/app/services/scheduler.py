from typing import List, Dict, Any, Tuple
from app.models.process import Process, ProcessResult
import copy
import logging

logger = logging.getLogger(__name__)

class AdvancedScheduler:
    def __init__(self):
        self.algorithms = {
            'FCFS': self.fcfs,
            'SJF': self.sjf,
            'SRTF': self.srtf,
            'Priority': self.priority_scheduling,
            'Round Robin': self.round_robin,
            'MLFQ': self.multilevel_feedback_queue
        }
    
    def fcfs(self, processes: List[Process]) -> List[ProcessResult]:
        """First Come First Serve scheduling"""
        try:
            processes_copy = sorted(copy.deepcopy(processes), key=lambda x: x.arrival_time)
            time = 0
            results = []
            
            for process in processes_copy:
                start = max(time, process.arrival_time)
                completion = start + process.burst_time
                turnaround = completion - process.arrival_time
                waiting = turnaround - process.burst_time
                response = start - process.arrival_time
                
                results.append(ProcessResult(
                    name=process.name,
                    start_time=start,
                    completion_time=completion,
                    turnaround_time=turnaround,
                    waiting_time=waiting,
                    response_time=response
                ))
                time = completion
            
            return results
        except Exception as e:
            logger.error(f"Error in FCFS algorithm: {e}")
            raise
    
    def sjf(self, processes: List[Process]) -> List[ProcessResult]:
        """Shortest Job First scheduling"""
        try:
            time = 0
            results = []
            ready_queue = []
            completed_names = set()
            remaining_processes = copy.deepcopy(processes)
            
            while len(completed_names) < len(processes):
                # Add arrived processes to ready queue
                for process in remaining_processes[:]:
                    if process.arrival_time <= time:
                        ready_queue.append(process)
                        remaining_processes.remove(process)
                
                if ready_queue:
                    # Select shortest job
                    current = min(ready_queue, key=lambda x: x.burst_time)
                    ready_queue.remove(current)
                    
                    start = max(time, current.arrival_time)
                    completion = start + current.burst_time
                    turnaround = completion - current.arrival_time
                    waiting = turnaround - current.burst_time
                    response = start - current.arrival_time
                    
                    results.append(ProcessResult(
                        name=current.name,
                        start_time=start,
                        completion_time=completion,
                        turnaround_time=turnaround,
                        waiting_time=waiting,
                        response_time=response
                    ))
                    
                    completed_names.add(current.name)
                    time = completion
                else:
                    time += 1
            
            return results
        except Exception as e:
            logger.error(f"Error in SJF algorithm: {e}")
            raise
    
    def srtf(self, processes: List[Process]) -> List[ProcessResult]:
        """Shortest Remaining Time First scheduling"""
        try:
            time = 0
            remaining_bt = {p.name: p.burst_time for p in processes}
            arrived_names = set()
            completed_names = set()
            results = []
            first_execution = {}
            process_map = {p.name: p for p in processes}
            
            while len(completed_names) < len(processes):
                # Add arrived processes
                for process in processes:
                    if process.arrival_time <= time and process.name not in arrived_names:
                        arrived_names.add(process.name)
                
                # Find process with shortest remaining time
                available_names = [name for name in arrived_names if name not in completed_names]
                if available_names:
                    current_name = min(available_names, key=lambda x: remaining_bt[x])
                    current = process_map[current_name]
                    
                    # Track first execution for response time
                    if current_name not in first_execution:
                        first_execution[current_name] = time
                    
                    # Execute for 1 time unit
                    remaining_bt[current_name] -= 1
                    time += 1
                    
                    # Check if process completed
                    if remaining_bt[current_name] == 0:
                        completion = time
                        turnaround = completion - current.arrival_time
                        waiting = turnaround - current.burst_time
                        response = first_execution[current_name] - current.arrival_time
                        
                        results.append(ProcessResult(
                            name=current.name,
                            start_time=first_execution[current_name],
                            completion_time=completion,
                            turnaround_time=turnaround,
                            waiting_time=waiting,
                            response_time=response
                        ))
                        completed_names.add(current_name)
                else:
                    time += 1
            
            return results
        except Exception as e:
            logger.error(f"Error in SRTF algorithm: {e}")
            raise
    
    def priority_scheduling(self, processes: List[Process]) -> List[ProcessResult]:
        """Priority scheduling (lower number = higher priority)"""
        try:
            time = 0
            results = []
            ready_queue = []
            completed_names = set()
            remaining_processes = copy.deepcopy(processes)
            
            while len(completed_names) < len(processes):
                # Add arrived processes to ready queue
                for process in remaining_processes[:]:
                    if process.arrival_time <= time:
                        ready_queue.append(process)
                        remaining_processes.remove(process)
                
                if ready_queue:
                    # Select highest priority (lowest number)
                    current = min(ready_queue, key=lambda x: x.priority)
                    ready_queue.remove(current)
                    
                    start = max(time, current.arrival_time)
                    completion = start + current.burst_time
                    turnaround = completion - current.arrival_time
                    waiting = turnaround - current.burst_time
                    response = start - current.arrival_time
                    
                    results.append(ProcessResult(
                        name=current.name,
                        start_time=start,
                        completion_time=completion,
                        turnaround_time=turnaround,
                        waiting_time=waiting,
                        response_time=response
                    ))
                    
                    completed_names.add(current.name)
                    time = completion
                else:
                    time += 1
            
            return results
        except Exception as e:
            logger.error(f"Error in Priority algorithm: {e}")
            raise
    
    def round_robin(self, processes: List[Process], quantum: int = 2) -> List[ProcessResult]:
        """Round Robin scheduling"""
        try:
            time = 0
            queue = []
            results = []
            remaining_bt = {p.name: p.burst_time for p in processes}
            arrived_names = set()
            completed_names = set()
            first_execution = {}
            
            while len(completed_names) < len(processes):
                # Add newly arrived processes
                for process in processes:
                    if (process.arrival_time <= time and 
                        process.name not in arrived_names):
                        queue.append(process)
                        arrived_names.add(process.name)
                
                if queue:
                    current = queue.pop(0)
                    
                    # Track first execution
                    if current.name not in first_execution:
                        first_execution[current.name] = time
                    
                    # Execute for quantum or remaining time
                    exec_time = min(quantum, remaining_bt[current.name])
                    time += exec_time
                    remaining_bt[current.name] -= exec_time
                    
                    # Add any newly arrived processes
                    for process in processes:
                        if (process.arrival_time <= time and 
                            process.name not in arrived_names and 
                            not any(p.name == process.name for p in queue)):
                            queue.append(process)
                            arrived_names.add(process.name)
                    
                    # Check if process completed
                    if remaining_bt[current.name] == 0:
                        completion = time
                        turnaround = completion - current.arrival_time
                        waiting = turnaround - current.burst_time
                        response = first_execution[current.name] - current.arrival_time
                        
                        results.append(ProcessResult(
                            name=current.name,
                            start_time=first_execution[current.name],
                            completion_time=completion,
                            turnaround_time=turnaround,
                            waiting_time=waiting,
                            response_time=response
                        ))
                        completed_names.add(current.name)
                    else:
                        # Add back to queue if not completed
                        queue.append(current)
                else:
                    time += 1
            
            return results
        except Exception as e:
            logger.error(f"Error in Round Robin algorithm: {e}")
            raise
    
    def multilevel_feedback_queue(self, processes: List[Process], quantum: int = 2) -> List[ProcessResult]:
        """Multilevel Feedback Queue scheduling"""
        try:
            # MLFQ with 3 levels
            queues = [[], [], []]
            quantum_levels = [2, 4, 8]
            time = 0
            results = []
            remaining_bt = {p.name: p.burst_time for p in processes}
            arrived_names = set()
            completed_names = set()
            first_execution = {}
            
            # Sort processes by arrival time for efficiency
            sorted_processes = sorted(processes, key=lambda x: x.arrival_time)
            arrival_index = 0
            
            while len(completed_names) < len(processes):
                # Add newly arrived processes to highest priority queue
                while (arrival_index < len(sorted_processes) and 
                       sorted_processes[arrival_index].arrival_time <= time):
                    process = sorted_processes[arrival_index]
                    if process.name not in arrived_names:
                        queues[0].append(process)
                        arrived_names.add(process.name)
                    arrival_index += 1
                
                # Find highest priority non-empty queue
                current_queue = -1
                for i in range(3):
                    if queues[i]:
                        current_queue = i
                        break
                
                if current_queue != -1:
                    current = queues[current_queue].pop(0)
                    
                    # Track first execution
                    if current.name not in first_execution:
                        first_execution[current.name] = time
                    
                    # Execute for quantum or remaining time
                    exec_time = min(quantum_levels[current_queue], remaining_bt[current.name])
                    time += exec_time
                    remaining_bt[current.name] -= exec_time
                    
                    # Check if process completed
                    if remaining_bt[current.name] == 0:
                        completion = time
                        turnaround = completion - current.arrival_time
                        waiting = turnaround - current.burst_time
                        response = first_execution[current.name] - current.arrival_time
                        
                        results.append(ProcessResult(
                            name=current.name,
                            start_time=first_execution[current.name],
                            completion_time=completion,
                            turnaround_time=turnaround,
                            waiting_time=waiting,
                            response_time=response
                        ))
                        completed_names.add(current.name)
                    else:
                        # Move to lower priority queue if not completed
                        next_level = min(2, current_queue + 1)
                        queues[next_level].append(current)
                    
                    # After executing, check for new arrivals again
                    while (arrival_index < len(sorted_processes) and 
                           sorted_processes[arrival_index].arrival_time <= time):
                        process = sorted_processes[arrival_index]
                        if process.name not in arrived_names:
                            queues[0].append(process)
                            arrived_names.add(process.name)
                        arrival_index += 1
                else:
                    # No process ready, advance time to next arrival
                    if arrival_index < len(sorted_processes):
                        time = sorted_processes[arrival_index].arrival_time
                    else:
                        break
            
            return results
        except Exception as e:
            logger.error(f"Error in MLFQ algorithm: {e}")
            raise
    
    def analyze_algorithms(self, processes: List[Process], quantum: int = 2) -> Dict[str, Any]:
        """Analyze all scheduling algorithms"""
        if not processes:
            raise ValueError("No processes provided for analysis")
        
        analysis = {}
        best_metrics = {
            'avg_waiting_time': {'value': float('inf'), 'algorithm': ''},
            'avg_turnaround_time': {'value': float('inf'), 'algorithm': ''},
            'avg_response_time': {'value': float('inf'), 'algorithm': ''},
            'throughput': {'value': 0, 'algorithm': ''}
        }
        
        for name, algorithm in self.algorithms.items():
            try:
                logger.info(f"Running {name} algorithm...")
                
                if name in ['Round Robin', 'MLFQ']:
                    results = algorithm(copy.deepcopy(processes), quantum)
                else:
                    results = algorithm(copy.deepcopy(processes))
                
                if not results:
                    raise ValueError(f"No results generated for {name}")
                
                # Calculate metrics
                avg_waiting = sum(r.waiting_time for r in results) / len(results)
                avg_turnaround = sum(r.turnaround_time for r in results) / len(results)
                avg_response = sum(r.response_time for r in results) / len(results)
                max_completion = max(r.completion_time for r in results)
                throughput = len(results) / max_completion if max_completion > 0 else 0
                
                analysis[name] = {
                    'results': [r.to_dict() for r in results],
                    'metrics': {
                        'avg_waiting_time': round(avg_waiting, 2),
                        'avg_turnaround_time': round(avg_turnaround, 2),
                        'avg_response_time': round(avg_response, 2),
                        'throughput': round(throughput, 4),
                        'total_time': max_completion
                    }
                }
                
                # Track best algorithms
                if avg_waiting < best_metrics['avg_waiting_time']['value']:
                    best_metrics['avg_waiting_time'] = {'value': avg_waiting, 'algorithm': name}
                if avg_turnaround < best_metrics['avg_turnaround_time']['value']:
                    best_metrics['avg_turnaround_time'] = {'value': avg_turnaround, 'algorithm': name}
                if avg_response < best_metrics['avg_response_time']['value']:
                    best_metrics['avg_response_time'] = {'value': avg_response, 'algorithm': name}
                if throughput > best_metrics['throughput']['value']:
                    best_metrics['throughput'] = {'value': throughput, 'algorithm': name}
                
                logger.info(f"✅ {name} completed successfully")
                    
            except Exception as e:
                logger.error(f"❌ Error in {name}: {e}")
                analysis[name] = {'error': str(e)}
        
        return {
            'all_results': analysis,
            'best_algorithms': best_metrics,
            'summary': self._generate_summary(analysis, best_metrics)
        }
    
    def _generate_summary(self, analysis: Dict, best_metrics: Dict) -> Dict[str, str]:
        """Generate performance summary"""
        summary = {}
        
        # Overall best algorithm (weighted score)
        scores = {}
        for algo_name, data in analysis.items():
            if 'error' not in data:
                metrics = data['metrics']
                score = (
                    (1 / (metrics['avg_waiting_time'] + 1)) * 0.3 +
                    (1 / (metrics['avg_turnaround_time'] + 1)) * 0.3 +
                    (1 / (metrics['avg_response_time'] + 1)) * 0.2 +
                    metrics['throughput'] * 0.2
                )
                scores[algo_name] = score
        
        if scores:
            best_overall = max(scores, key=scores.get)
            summary['best_overall'] = best_overall
            summary['recommendation'] = self._get_recommendation(best_overall)
        
        return summary
    
    def _get_recommendation(self, best_overall: str) -> str:
        """Generate recommendation based on results"""
        recommendations = {
            'FCFS': "Good for batch processing with predictable arrival times",
            'SJF': "Optimal for minimizing average waiting time when burst times are known",
            'SRTF': "Best for interactive systems requiring quick response",
            'Priority': "Suitable for systems with different process importance levels",
            'Round Robin': "Ideal for time-sharing systems with fair CPU allocation",
            'MLFQ': "Excellent for mixed workloads with different process types"
        }
        
        return recommendations.get(best_overall, "Consider workload characteristics for optimal choice")

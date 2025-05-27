import numpy as np
from typing import List, Dict, Any
from app.models.process import ProcessResult
import logging

logger = logging.getLogger(__name__)

class PerformanceAnalytics:
    @staticmethod
    def generate_recommendations(analysis: Dict[str, Any]) -> List[str]:
        """Generate performance recommendations"""
        recommendations = []
        
        try:
            for algo_name, data in analysis.get('all_results', {}).items():
                if 'error' in data:
                    continue
                    
                metrics = data.get('metrics', {})
                
                # High waiting time
                if metrics.get('avg_waiting_time', 0) > 10:
                    recommendations.append(
                        f"{algo_name}: Consider reducing process arrival rate or using preemptive scheduling"
                    )
                
                # Low throughput
                if metrics.get('throughput', 0) < 0.1:
                    recommendations.append(
                        f"{algo_name}: Low throughput detected - consider shorter time quantum or different algorithm"
                    )
                
                # High response time
                if metrics.get('avg_response_time', 0) > 5:
                    recommendations.append(
                        f"{algo_name}: High response time - consider preemptive algorithms for better interactivity"
                    )
            
            # General recommendations
            best_algo = analysis.get('summary', {}).get('best_overall', '')
            if best_algo:
                recommendations.append(f"Overall recommendation: Use {best_algo} for this workload pattern")
            
            if not recommendations:
                recommendations.append("All algorithms performed well for this workload")
                
        except Exception as e:
            logger.error(f"Error generating recommendations: {e}")
            recommendations.append("Unable to generate recommendations due to analysis error")
        
        return recommendations

'use client';

import { TripRecommendation } from '@/types';
import {
  Lightbulb,
  Clock,
  AlertTriangle,
  CheckCircle,
  Car,
  Shirt,
} from 'lucide-react';

interface TripRecommendationsProps {
  recommendations: TripRecommendation;
}

export default function TripRecommendationsCard({
  recommendations,
}: TripRecommendationsProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-powder-500" />
        Trip Recommendations
      </h2>

      {/* Best departure time */}
      <div className="mb-4 p-4 bg-powder-50 rounded-lg">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="w-4 h-4 text-powder-600" />
          <span className="text-sm font-medium text-powder-700">
            Recommended Departure
          </span>
        </div>
        <div className="text-2xl font-bold text-powder-800">
          {recommendations.bestDepartureTime}
        </div>
      </div>

      {/* Warnings */}
      {recommendations.warnings.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            Warnings
          </h3>
          <ul className="space-y-2">
            {recommendations.warnings.map((warning, index) => (
              <li
                key={index}
                className="text-sm text-yellow-800 bg-yellow-50 px-3 py-2 rounded-lg"
              >
                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Gear recommendations */}
      {recommendations.gearRecommendations.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Shirt className="w-4 h-4 text-gray-500" />
            Gear & Equipment
          </h3>
          <ul className="space-y-2">
            {recommendations.gearRecommendations.map((gear, index) => (
              <li
                key={index}
                className="text-sm text-gray-700 flex items-start gap-2"
              >
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                {gear}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tips */}
      {recommendations.tips.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Tips</h3>
          <ul className="space-y-2">
            {recommendations.tips.map((tip, index) => (
              <li
                key={index}
                className="text-sm text-gray-600 flex items-start gap-2"
              >
                <span className="text-powder-500">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Parking */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex items-start gap-2">
          <Car className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
          <div>
            <span className="text-sm font-medium text-gray-700">Parking: </span>
            <span className="text-sm text-gray-600">
              {recommendations.parkingSuggestion}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

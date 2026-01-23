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

      {/* Departure time recommendation */}
      <div className={`mb-4 p-4 rounded-lg ${
        recommendations.departureRecommendation.isGood
          ? 'bg-green-50'
          : 'bg-yellow-50'
      }`}>
        <div className="flex items-center gap-2 mb-2">
          <Clock className={`w-4 h-4 ${
            recommendations.departureRecommendation.isGood
              ? 'text-green-600'
              : 'text-yellow-600'
          }`} />
          <span className={`text-sm font-medium ${
            recommendations.departureRecommendation.isGood
              ? 'text-green-700'
              : 'text-yellow-700'
          }`}>
            Your {recommendations.departureRecommendation.userTime} Departure
          </span>
        </div>
        {recommendations.departureRecommendation.isGood ? (
          <div className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-base font-semibold text-green-800">
                Looks good!
              </div>
              <p className="text-sm text-green-700 mt-1">
                {recommendations.departureRecommendation.reason}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-base font-semibold text-yellow-800">
                Consider leaving {recommendations.departureRecommendation.suggestedTime}
              </div>
              <p className="text-sm text-yellow-700 mt-1">
                {recommendations.departureRecommendation.reason}
              </p>
            </div>
          </div>
        )}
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

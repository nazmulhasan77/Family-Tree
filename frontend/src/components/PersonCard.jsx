import React from 'react'
import { Link } from 'react-router-dom'

function PersonCard({ person, familyId, onClick }) {
  const photoPath = person.photo_path ? `http://localhost:8000${person.photo_path}` : null

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow cursor-pointer"
    >
      <div className="flex flex-col items-center">
        {photoPath ? (
          <img
            src={photoPath}
            alt={person.name}
            className="w-20 h-20 rounded-full mb-3 object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full mb-3 bg-gray-300 flex items-center justify-center">
            <span className="text-gray-600 text-2xl">👤</span>
          </div>
        )}

        <h3 className="font-bold text-center">{person.name}</h3>
        <p className="text-sm text-gray-600">
          {person.gender} • {person.blood_group || 'N/A'}
        </p>

        {familyId && (
          <Link
            to={`/family/${familyId}/person/${person.id}`}
            className="mt-3 bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
          >
            View Profile
          </Link>
        )}
      </div>
    </div>
  )
}

export default PersonCard
